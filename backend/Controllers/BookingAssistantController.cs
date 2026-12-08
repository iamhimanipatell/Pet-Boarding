using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Net;
using System.Net.Http;
using System.Text;
using System.Text.Json;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Configuration;

namespace PetBoarding.Api.Controllers;

[ApiController]
[Route("api/booking-assistant")]
public class BookingAssistantController : ControllerBase
{
    private const string DefaultPrimaryModel = "gemini-3.5-flash-lite";
    private const string DefaultFallbackModel = "gemini-flash-lite-latest";
    private const long MaxImageBytes = 5 * 1024 * 1024; // 5 MB
    private const long MaxAudioBytes = 10 * 1024 * 1024; // 10 MB

    private static readonly Dictionary<string, string> ExtensionToMime = new(StringComparer.OrdinalIgnoreCase)
    {
        [".jpg"] = "image/jpeg",
        [".jpeg"] = "image/jpeg",
        [".png"] = "image/png",
        [".webp"] = "image/webp"
    };

    private static readonly HashSet<string> AllowedMimeTypes = new(StringComparer.OrdinalIgnoreCase)
    {
        "image/jpeg",
        "image/png",
        "image/webp"
    };

    private static readonly Dictionary<string, string> AudioExtensionToMime = new(StringComparer.OrdinalIgnoreCase)
    {
        [".webm"] = "audio/webm",
        [".mp4"] = "audio/mp4",
        [".m4a"] = "audio/mp4",
        [".mp3"] = "audio/mp3",
        [".wav"] = "audio/wav",
        [".ogg"] = "audio/ogg",
        [".aac"] = "audio/aac",
        [".flac"] = "audio/flac"
    };

    private static readonly HashSet<string> AllowedAudioMimeTypes = new(StringComparer.OrdinalIgnoreCase)
    {
        "audio/webm",
        "audio/mp4",
        "audio/mpeg",
        "audio/mp3",
        "audio/wav",
        "audio/ogg",
        "audio/aac",
        "audio/flac"
    };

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
    public async Task<IActionResult> ParseMessage()
    {
        string? message = null;
        string? imageBase64 = null;
        string? imageMimeType = null;
        string? audioBase64 = null;
        string? audioMimeType = null;

        try
        {
            if (Request.HasFormContentType)
            {
                var form = await Request.ReadFormAsync();
                message = form["message"].FirstOrDefault() ?? form["Message"].FirstOrDefault();

                var imageFile = form.Files.GetFile("image")
                    ?? form.Files.GetFile("Image");

                if (imageFile != null && imageFile.Length > 0)
                {
                    if (imageFile.Length > MaxImageBytes)
                    {
                        return BadRequest(new { success = false, message = "Image exceeds the maximum upload limit of 5 MB." });
                    }

                    imageMimeType = NormalizeImageMimeType(imageFile.ContentType, imageFile.FileName);
                    if (imageMimeType == null)
                    {
                        return BadRequest(new { success = false, message = "Unsupported image format. Please upload a JPG, PNG, or WEBP image." });
                    }

                    await using var ms = new MemoryStream();
                    await imageFile.CopyToAsync(ms);
                    imageBase64 = Convert.ToBase64String(ms.ToArray());
                }

                var audioFile = form.Files.GetFile("audio")
                    ?? form.Files.GetFile("Audio");

                if (audioFile != null && audioFile.Length > 0)
                {
                    if (audioFile.Length > MaxAudioBytes)
                    {
                        return BadRequest(new { success = false, message = "Audio recording exceeds the maximum upload limit of 10 MB." });
                    }

                    audioMimeType = NormalizeAudioMimeType(audioFile.ContentType, audioFile.FileName);
                    if (audioMimeType == null)
                    {
                        return BadRequest(new { success = false, message = "Unsupported audio format. Please record or upload WEBM, MP4, MP3, WAV, or OGG audio." });
                    }

                    await using var audioMs = new MemoryStream();
                    await audioFile.CopyToAsync(audioMs);
                    audioBase64 = Convert.ToBase64String(audioMs.ToArray());
                }
            }
            else
            {
                var request = await JsonSerializer.DeserializeAsync<ParseRequestDto>(
                    Request.Body,
                    new JsonSerializerOptions { PropertyNameCaseInsensitive = true });

                message = request?.Message;

                if (!string.IsNullOrWhiteSpace(request?.ImageBase64))
                {
                    var (cleanBase64, detectedMime) = ParseDataUrlOrBase64(request.ImageBase64, request.ImageMimeType);
                    imageMimeType = NormalizeImageMimeType(detectedMime, null);
                    if (imageMimeType == null)
                    {
                        return BadRequest(new { success = false, message = "Unsupported image format. Please upload a JPG, PNG, or WEBP image." });
                    }

                    byte[] bytes;
                    try
                    {
                        bytes = Convert.FromBase64String(cleanBase64);
                    }
                    catch (FormatException)
                    {
                        return BadRequest(new { success = false, message = "Invalid base64 image payload." });
                    }

                    if (bytes.Length > MaxImageBytes)
                    {
                        return BadRequest(new { success = false, message = "Image exceeds the maximum upload limit of 5 MB." });
                    }

                    imageBase64 = cleanBase64;
                }

                if (!string.IsNullOrWhiteSpace(request?.AudioBase64))
                {
                    var (cleanAudioBase64, detectedAudioMime) = ParseDataUrlOrBase64(request.AudioBase64, request.AudioMimeType);
                    audioMimeType = NormalizeAudioMimeType(detectedAudioMime, null);
                    if (audioMimeType == null)
                    {
                        return BadRequest(new { success = false, message = "Unsupported audio format. Please record or upload WEBM, MP4, MP3, WAV, or OGG audio." });
                    }

                    byte[] audioBytes;
                    try
                    {
                        audioBytes = Convert.FromBase64String(cleanAudioBase64);
                    }
                    catch (FormatException)
                    {
                        return BadRequest(new { success = false, message = "Invalid base64 audio payload." });
                    }

                    if (audioBytes.Length > MaxAudioBytes)
                    {
                        return BadRequest(new { success = false, message = "Audio recording exceeds the maximum upload limit of 10 MB." });
                    }

                    audioBase64 = cleanAudioBase64;
                }
            }
        }
        catch (Exception ex) when (ex is JsonException or InvalidDataException)
        {
            return BadRequest(new { success = false, message = "Invalid request payload." });
        }

        if (string.IsNullOrWhiteSpace(message) && string.IsNullOrWhiteSpace(imageBase64) && string.IsNullOrWhiteSpace(audioBase64))
        {
            return BadRequest(new { success = false, message = "Message, image, or audio is required." });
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
        var hasImage = !string.IsNullOrWhiteSpace(imageBase64);
        var hasAudio = !string.IsNullOrWhiteSpace(audioBase64);
        var userMessageText = string.IsNullOrWhiteSpace(message)
            ? "(No typed text provided; extract details from the attached media.)"
            : message.Trim();

        var prompt = $@"
You are an expert multimodal booking assistant for a Pet Boarding application.
Extract information from the user's message{(hasImage ? ", the attached image" : "")}{(hasAudio ? ", and the attached voice audio" : "")} to pre-fill a booking request form.
Today's date is {today}.

User Message: ""{userMessageText}""
Image Attached: {(hasImage ? "Yes" : "No")}
Audio Attached: {(hasAudio ? "Yes" : "No")}

Output JSON schema and rules:
1. Properties (camelCase):
- customerName: string or null (the customer's name)
- phoneNumber: string or null (phone number)
- email: string or null (email address)
- petName: string or null (name of the pet)
- petType: string or null (must be exactly one of: ""Dog"", ""Cat"", ""Other"")
- breed: string or null (breed of the pet, if mentioned or clearly visible in an attached pet photo/document)
- petAge: integer or null (age of the pet in years, if mentioned or explicitly written)
- startDate: string or null (check-in date formatted as YYYY-MM-DD)
- endDate: string or null (check-out date formatted as YYYY-MM-DD)
- serviceType: string or null (must be exactly one of: ""Boarding"", ""Daycare"", ""Grooming"")
- specialRequirements: string or null (any special needs/diet/medical/vaccination requirements)
- message: string or null (any additional message or questions for the hostel)
- imageCategory: string or null (if an image is attached: ""pet_photo"" if it shows a pet, ""document_or_note"" if it is a vet/vaccination record, screenshot, or handwritten note, or ""unrelated"" if it has neither pets nor booking info; null if no image attached)
- photoSummary: string or null (if an image is attached, a concise 1-sentence summary of what you spotted in the image; null if no image attached)
- transcript: string or null (if voice audio is attached, a concise verbatim or cleaned transcription of what was spoken in the audio; null if no audio attached)

2. Rules:
- Extract ONLY what is stated in the text, spoken in the audio, or directly observable in the attached image without wild guessing.
- Do NOT hallucinate names, dates, phone numbers, or emails. If not present, set to null.
- Resolve relative dates (like ""tomorrow"" or ""next weekend"") relative to today's date ({today}) and format as YYYY-MM-DD.
- For petType, map dog -> ""Dog"", cat -> ""Cat"", and other animals (rabbit, bird, hamster, etc.) to ""Other"". If not mentioned or visible, set to null.
- For serviceType, map basic boarding/boarding/stay -> ""Boarding"", daycare -> ""Daycare"", grooming -> ""Grooming"". If not mentioned, set to null.
- When voice audio is attached: transcribe what the user said into transcript and extract all booking details mentioned in speech (handling natural spoken numbers, dates, and emails like ""at gmail dot com"").
- When a pet photo is attached: identify petType and the most likely breed (e.g., ""Golden Retriever"", ""Pug"", ""Persian Cat"", or ""Mixed Breed"" if clearly mixed). Only fill petName or petAge from a pet photo if visibly written (such as on a collar tag or caption).
- When a vet record, vaccination card, handwritten note, or screenshot is attached: read the visible text carefully and extract customer/pet/date details plus relevant medical, allergy, diet, or vaccination notes into specialRequirements.
";

        var parts = new List<object>
        {
            new { text = prompt }
        };

        if (hasImage && imageMimeType != null)
        {
            parts.Add(new
            {
                inlineData = new
                {
                    mimeType = imageMimeType,
                    data = imageBase64
                }
            });
        }

        if (hasAudio && audioMimeType != null)
        {
            parts.Add(new
            {
                inlineData = new
                {
                    mimeType = audioMimeType,
                    data = audioBase64
                }
            });
        }

        var requestBody = new
        {
            contents = new[]
            {
                new
                {
                    role = "user",
                    parts = parts.ToArray()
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
                        ["message"] = new { type = "STRING", nullable = true },
                        ["imageCategory"] = new { type = "STRING", @enum = new[] { "pet_photo", "document_or_note", "unrelated" }, nullable = true },
                        ["photoSummary"] = new { type = "STRING", nullable = true },
                        ["transcript"] = new { type = "STRING", nullable = true }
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

    private static string? NormalizeImageMimeType(string? contentType, string? fileName)
    {
        var candidate = contentType?.Split(';')[0].Trim();
        if (!string.IsNullOrWhiteSpace(candidate))
        {
            if (string.Equals(candidate, "image/jpg", StringComparison.OrdinalIgnoreCase))
            {
                return "image/jpeg";
            }

            if (AllowedMimeTypes.Contains(candidate))
            {
                return candidate.ToLowerInvariant();
            }
        }

        if (!string.IsNullOrWhiteSpace(fileName))
        {
            var ext = Path.GetExtension(fileName);
            if (!string.IsNullOrEmpty(ext) && ExtensionToMime.TryGetValue(ext, out var mappedMime))
            {
                return mappedMime;
            }
        }

        return null;
    }

    private static string? NormalizeAudioMimeType(string? contentType, string? fileName)
    {
        var candidate = contentType?.Split(';')[0].Trim();
        if (!string.IsNullOrWhiteSpace(candidate))
        {
            if (string.Equals(candidate, "audio/x-m4a", StringComparison.OrdinalIgnoreCase))
            {
                return "audio/mp4";
            }

            if (string.Equals(candidate, "audio/x-wav", StringComparison.OrdinalIgnoreCase) ||
                string.Equals(candidate, "audio/wave", StringComparison.OrdinalIgnoreCase))
            {
                return "audio/wav";
            }

            if (AllowedAudioMimeTypes.Contains(candidate))
            {
                return candidate.ToLowerInvariant();
            }
        }

        if (!string.IsNullOrWhiteSpace(fileName))
        {
            var ext = Path.GetExtension(fileName);
            if (!string.IsNullOrEmpty(ext) && AudioExtensionToMime.TryGetValue(ext, out var mappedMime))
            {
                return mappedMime;
            }
        }

        return null;
    }

    private static (string Base64, string? MimeType) ParseDataUrlOrBase64(string raw, string? explicitMime)
    {
        var trimmed = raw.Trim();
        if (trimmed.StartsWith("data:", StringComparison.OrdinalIgnoreCase))
        {
            var commaIndex = trimmed.IndexOf(',');
            if (commaIndex > 0)
            {
                var header = trimmed[5..commaIndex];
                var mime = header.Split(';')[0].Trim();
                var base64Part = trimmed[(commaIndex + 1)..].Trim();
                return (base64Part, string.IsNullOrWhiteSpace(explicitMime) ? mime : explicitMime);
            }
        }

        return (trimmed, explicitMime);
    }
}

public class ParseRequestDto
{
    public string? Message { get; set; }
    public string? ImageBase64 { get; set; }
    public string? ImageMimeType { get; set; }
    public string? AudioBase64 { get; set; }
    public string? AudioMimeType { get; set; }
}
