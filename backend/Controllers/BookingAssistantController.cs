using System;
using System.Collections.Generic;
using System.Linq;
using System.Net;
using System.Net.Http;
using System.Text;
using System.Text.Json;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Configuration;

namespace PetBoarding.Api.Controllers;

[ApiController]
[Route("api/booking-assistant")]
public class BookingAssistantController : ControllerBase
{
    private const string DefaultPrimaryModel = "gemini-3.5-flash-lite";
    private const string DefaultFallbackModel = "gemini-flash-lite-latest";

    private readonly HttpClient _httpClient;
    private readonly string? _apiKey;
    private readonly string _primaryModel;

    public BookingAssistantController(HttpClient httpClient, IConfiguration configuration)
    {
        _httpClient = httpClient;
        _apiKey = ResolveApiKey(configuration);
        var configuredModel = configuration["Gemini:Model"];
        _primaryModel = string.IsNullOrWhiteSpace(configuredModel)
            ? DefaultPrimaryModel
            : configuredModel.Trim();
    }

    [HttpPost("parse")]
    public async Task<IActionResult> ParseMessage([FromBody] ParseRequestDto request)
    {
        if (string.IsNullOrWhiteSpace(request?.Message))
        {
            return BadRequest(new { success = false, message = "Message is required." });
        }

        if (string.IsNullOrWhiteSpace(_apiKey))
        {
            return StatusCode(500, new
            {
                success = false,
                message = "Gemini API key is not configured. Please set the Gemini:ApiKey secret or GEMINI_API_KEY environment variable."
            });
        }

        var today = DateTime.Today.ToString("yyyy-MM-dd");
        var prompt = $@"
You are an expert booking assistant for a Pet Boarding application.
Extract information from the following user message to pre-fill a booking request form.
Today's date is {today}.

User Message: ""{request.Message}""

Output JSON schema and rules:
1. Properties (camelCase):
- customerName: string or null (the customer's name)
- phoneNumber: string or null (phone number)
- email: string or null (email address)
- petName: string or null (name of the pet)
- petType: string or null (must be exactly one of: ""Dog"", ""Cat"", ""Other"")
- breed: string or null (breed of the pet, if mentioned)
- petAge: integer or null (age of the pet in years, if mentioned)
- startDate: string or null (check-in date formatted as YYYY-MM-DD)
- endDate: string or null (check-out date formatted as YYYY-MM-DD)
- serviceType: string or null (must be exactly one of: ""Boarding"", ""Daycare"", ""Grooming"")
- specialRequirements: string or null (any special needs/diet/medical requirements)
- message: string or null (any additional message or questions for the hostel)

2. Rules:
- Extract ONLY what is explicitly stated or can be directly inferred without guessing.
- Do NOT hallucinate or guess any fields. If a field is not mentioned or cannot be inferred, set it to null.
- Resolve relative dates (like ""tomorrow"" or ""next weekend"") relative to today's date ({today}) and format as YYYY-MM-DD.
- For petType, map dog -> ""Dog"", cat -> ""Cat"", and other animals to ""Other"". If not mentioned, set to null.
- For serviceType, map basic boarding/boarding/stay -> ""Boarding"", daycare -> ""Daycare"", grooming -> ""Grooming"". If not mentioned, set to null.
";

        var requestBody = new
        {
            contents = new[]
            {
                new
                {
                    role = "user",
                    parts = new[]
                    {
                        new { text = prompt }
                    }
                }
            },
            generationConfig = new
            {
                temperature = 0.1,
                responseMimeType = "application/json",
                responseSchema = new
                {
                    type = "OBJECT",
                    properties = new Dictionary<string, object>
                    {
                        ["customerName"] = new { type = "STRING", nullable = true },
                        ["phoneNumber"] = new { type = "STRING", nullable = true },
                        ["email"] = new { type = "STRING", nullable = true },
                        ["petName"] = new { type = "STRING", nullable = true },
                        ["petType"] = new { type = "STRING", @enum = new[] { "Dog", "Cat", "Other" }, nullable = true },
                        ["breed"] = new { type = "STRING", nullable = true },
                        ["petAge"] = new { type = "INTEGER", nullable = true },
                        ["startDate"] = new { type = "STRING", nullable = true },
                        ["endDate"] = new { type = "STRING", nullable = true },
                        ["serviceType"] = new { type = "STRING", @enum = new[] { "Boarding", "Daycare", "Grooming" }, nullable = true },
                        ["specialRequirements"] = new { type = "STRING", nullable = true },
                        ["message"] = new { type = "STRING", nullable = true }
                    }
                }
            }
        };

        var payloadJson = JsonSerializer.Serialize(requestBody);

        try
        {
            var (response, responseBody) = await SendWithFallbackAsync(payloadJson);

            if (!response.IsSuccessStatusCode)
            {
                return StatusCode((int)response.StatusCode, new
                {
                    success = false,
                    message = $"Gemini API error: {responseBody}"
                });
            }

            var text = ExtractCandidateText(responseBody);
            if (string.IsNullOrWhiteSpace(text))
            {
                return BadRequest(new { success = false, message = "Could not extract data from the Gemini response." });
            }

            var cleanedJson = StripMarkdownCodeFence(text);
            using var parsedData = JsonDocument.Parse(cleanedJson);

            if (parsedData.RootElement.ValueKind != JsonValueKind.Object || !HasAnyPopulatedField(parsedData.RootElement))
            {
                return BadRequest(new
                {
                    success = false,
                    message = "Could not extract any booking details from your message."
                });
            }

            return Ok(parsedData.RootElement.Clone());
        }
        catch (JsonException ex)
        {
            Console.WriteLine($"BOOKING ASSISTANT JSON ERROR: {ex.Message}");
            return BadRequest(new { success = false, message = "Gemini returned invalid JSON for the booking details." });
        }
        catch (Exception ex)
        {
            Console.WriteLine($"BOOKING ASSISTANT ERROR: {ex.GetType().Name}: {ex.Message}");
            Console.WriteLine($"STACK TRACE: {ex.StackTrace}");
            return StatusCode(500, new { success = false, message = $"An error occurred while parsing: {ex.Message}" });
        }
    }

    private async Task<(HttpResponseMessage Response, string Body)> SendWithFallbackAsync(string payloadJson)
    {
        var modelsToTry = new List<string> { _primaryModel };
        if (!string.Equals(_primaryModel, DefaultFallbackModel, StringComparison.OrdinalIgnoreCase))
        {
            modelsToTry.Add(DefaultFallbackModel);
        }

        HttpResponseMessage? lastResponse = null;
        string lastBody = string.Empty;

        foreach (var model in modelsToTry)
        {
            var endpoint = $"https://generativelanguage.googleapis.com/v1beta/models/{Uri.EscapeDataString(model)}:generateContent";
            using var httpRequest = new HttpRequestMessage(HttpMethod.Post, endpoint);
            httpRequest.Headers.Add("x-goog-api-key", _apiKey);
            httpRequest.Content = new StringContent(payloadJson, Encoding.UTF8, "application/json");

            var response = await _httpClient.SendAsync(httpRequest);
            var body = await response.Content.ReadAsStringAsync();

            if (response.IsSuccessStatusCode)
            {
                return (response, body);
            }

            lastResponse?.Dispose();
            lastResponse = response;
            lastBody = body;

            // Retry with fallback model only on model-unavailable / transient capacity errors
            if (response.StatusCode is not (HttpStatusCode.NotFound or HttpStatusCode.ServiceUnavailable or HttpStatusCode.TooManyRequests))
            {
                break;
            }
        }

        return (lastResponse!, lastBody);
    }

    private static string? ResolveApiKey(IConfiguration configuration)
    {
        var candidates = new[]
        {
            configuration["Gemini:ApiKey"],
            Environment.GetEnvironmentVariable("GEMINI_API_KEY"),
            Environment.GetEnvironmentVariable("GOOGLE_API_KEY")
        };

        return candidates.FirstOrDefault(v =>
            !string.IsNullOrWhiteSpace(v) &&
            !v.Trim().StartsWith("your-", StringComparison.OrdinalIgnoreCase));
    }

    private static string? ExtractCandidateText(string responseJson)
    {
        using var doc = JsonDocument.Parse(responseJson);
        if (!doc.RootElement.TryGetProperty("candidates", out var candidates) ||
            candidates.ValueKind != JsonValueKind.Array ||
            candidates.GetArrayLength() == 0)
        {
            return null;
        }

        var firstCandidate = candidates[0];
        if (!firstCandidate.TryGetProperty("content", out var content) ||
            !content.TryGetProperty("parts", out var parts) ||
            parts.ValueKind != JsonValueKind.Array)
        {
            return null;
        }

        foreach (var part in parts.EnumerateArray())
        {
            if (part.TryGetProperty("text", out var textElement))
            {
                var text = textElement.GetString();
                if (!string.IsNullOrWhiteSpace(text))
                {
                    return text;
                }
            }
        }

        return null;
    }

    private static string StripMarkdownCodeFence(string text)
    {
        var trimmed = text.Trim();
        if (!trimmed.StartsWith("```", StringComparison.Ordinal))
        {
            return trimmed;
        }

        var firstNewLine = trimmed.IndexOf('\n');
        if (firstNewLine >= 0)
        {
            trimmed = trimmed[(firstNewLine + 1)..];
        }

        var lastFence = trimmed.LastIndexOf("```", StringComparison.Ordinal);
        if (lastFence >= 0)
        {
            trimmed = trimmed[..lastFence];
        }

        return trimmed.Trim();
    }

    private static bool HasAnyPopulatedField(JsonElement root)
    {
        foreach (var prop in root.EnumerateObject())
        {
            if (prop.Value.ValueKind is JsonValueKind.Null or JsonValueKind.Undefined)
            {
                continue;
            }

            if (prop.Value.ValueKind == JsonValueKind.String && string.IsNullOrWhiteSpace(prop.Value.GetString()))
            {
                continue;
            }

            return true;
        }

        return false;
    }
}

public class ParseRequestDto
{
    public string Message { get; set; } = string.Empty;
}
