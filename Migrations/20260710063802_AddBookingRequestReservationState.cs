using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace PetBoarding.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddBookingRequestReservationState : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<bool>(
                name: "CapacityReserved",
                table: "BookingRequests",
                type: "bit",
                nullable: false,
                defaultValue: false);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "CapacityReserved",
                table: "BookingRequests");
        }
    }
}
