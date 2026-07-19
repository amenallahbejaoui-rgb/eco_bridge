// Get user-specific storage keys
function getUserKey(baseKey) {
    try {
        const token = localStorage.getItem("token");
        if (!token) return baseKey;
        
        // Simple JWT decode to get user ID
        const payload = JSON.parse(atob(token.split('.')[1]));
        const userId = payload.sub || payload.nameid || payload.userId || payload.UserId;
        
        if (userId) {
            return `${baseKey}.${userId}`;
        }
        return baseKey;
    } catch {
        return baseKey;
    }
}

const DONOR_LOCAL_KEY = "donor.localDonations";
const CHARITY_BROWSE_KEY = "charity.browseDonations";
const CHARITY_ACCEPTED_KEY = "charity.acceptedDonations";

function readJson(key, fallback = []) {
    try {
        const userKey = getUserKey(key);
        const raw = localStorage.getItem(userKey);
        const parsed = raw ? JSON.parse(raw) : fallback;
        return Array.isArray(parsed) ? parsed : fallback;
    } catch {
        return fallback;
    }
}

function writeJson(key, value) {
    const userKey = getUserKey(key);
    localStorage.setItem(userKey, JSON.stringify(value));
}

export function getLocalDonations() {
    return readJson(DONOR_LOCAL_KEY, []);
}

export function saveLocalDonation(donation) {
    const current = getLocalDonations();
    const next = [donation, ...current].slice(0, 100);
    writeJson(DONOR_LOCAL_KEY, next);
    return next;
}

export function upsertLocalDonation(donation) {
    const current = getLocalDonations();
    const next = current.some((item) => String(item.id) === String(donation.id))
        ? current.map((item) => (String(item.id) === String(donation.id) ? { ...item, ...donation } : item))
        : [donation, ...current];
    writeJson(DONOR_LOCAL_KEY, next);
    return next;
}

export function getLocalBrowseDonations() {
    return readJson(CHARITY_BROWSE_KEY, []);
}

export function setLocalBrowseDonations(donations) {
    writeJson(CHARITY_BROWSE_KEY, donations);
    return donations;
}

export function getLocalAcceptedDonations() {
    return readJson(CHARITY_ACCEPTED_KEY, []);
}

export function setLocalAcceptedDonations(donations) {
    writeJson(CHARITY_ACCEPTED_KEY, donations);
    return donations;
}

export function applyDonationAcceptance(donation) {
    const normalizedId = String(donation?.id ?? "");
    const acceptedDonation = {
        ...donation,
        status: "Accepted",
        acceptedAt: donation.acceptedAt || new Date().toISOString(),
        acceptedBy: donation.acceptedBy || "charity"
    };

    const donorDonations = getLocalDonations().map((item) =>
        String(item.id) === normalizedId ? { ...item, ...acceptedDonation } : item
    );
    writeJson(DONOR_LOCAL_KEY, donorDonations);

    const browseDonations = getLocalBrowseDonations().map((item) =>
        String(item.id) === normalizedId ? { ...item, ...acceptedDonation } : item
    );
    writeJson(CHARITY_BROWSE_KEY, browseDonations);

    const acceptedDonations = getLocalAcceptedDonations();
    const alreadyExists = acceptedDonations.some((item) => String(item.id) === normalizedId);
    const nextAcceptedDonations = alreadyExists
        ? acceptedDonations.map((item) => (String(item.id) === normalizedId ? { ...item, ...acceptedDonation } : item))
        : [acceptedDonation, ...acceptedDonations];
    writeJson(CHARITY_ACCEPTED_KEY, nextAcceptedDonations);

    return acceptedDonation;
}
