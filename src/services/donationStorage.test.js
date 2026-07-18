import { applyDonationAcceptance } from "./donationStorage";

describe("applyDonationAcceptance", () => {
    beforeEach(() => {
        localStorage.clear();
    });

    it("marks a donation accepted in donor and charity storage", () => {
        localStorage.setItem(
            "donor.localDonations",
            JSON.stringify([{ id: 10, status: "Pending" }])
        );
        localStorage.setItem(
            "charity.browseDonations",
            JSON.stringify([{ id: 10, status: "Pending" }])
        );
        localStorage.setItem("charity.acceptedDonations", JSON.stringify([]));

        const updated = applyDonationAcceptance({ id: 10, status: "Accepted" });

        expect(updated.status).toBe("Accepted");

        const donorDonations = JSON.parse(localStorage.getItem("donor.localDonations") || "[]");
        const acceptedDonations = JSON.parse(localStorage.getItem("charity.acceptedDonations") || "[]");
        const browseDonations = JSON.parse(localStorage.getItem("charity.browseDonations") || "[]");

        expect(donorDonations[0].status).toBe("Accepted");
        expect(acceptedDonations[0].id).toBe(10);
        expect(browseDonations[0].status).toBe("Accepted");
    });
});
