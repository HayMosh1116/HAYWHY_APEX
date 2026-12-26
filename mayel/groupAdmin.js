"use strict";

function normalizeJid(value) {
    if (typeof value !== "string" || !value.trim()) return "";
    const raw = value.trim().toLowerCase().split("/")[0];
    const at = raw.lastIndexOf("@");
    const local = (at >= 0 ? raw.slice(0, at) : raw).split(":")[0];
    const domain = at >= 0 ? raw.slice(at + 1) : "s.whatsapp.net";
    return local && domain ? `${local}@${domain}` : "";
}

function participantIdentityValues(participant) {
    if (!participant || typeof participant !== "object") return [];
    return [participant.id, participant.pn, participant.lid, participant.phoneNumber]
        .map(normalizeJid)
        .filter(Boolean);
}

function matchesAnyIdentity(participant, candidates) {
    const participantIds = new Set(participantIdentityValues(participant));
    return candidates.some((candidate) => {
        const normalized = normalizeJid(candidate);
        return normalized && participantIds.has(normalized);
    });
}

function hasAdminRole(participant) {
    return participant?.admin === "admin"
        || participant?.admin === "superadmin"
        || participant?.admin === true;
}

function getGroupAdminFlags(participants, botCandidates, senderCandidates) {
    const list = Array.isArray(participants) ? participants : [];
    const botIds = (botCandidates || []).filter(Boolean);
    const senderIds = (senderCandidates || []).filter(Boolean);
    const botParticipant = list.find((p) => matchesAnyIdentity(p, botIds)) || null;
    const senderParticipant = list.find((p) => matchesAnyIdentity(p, senderIds)) || null;
    return {
        botParticipant,
        senderParticipant,
        isBotAdmin: hasAdminRole(botParticipant),
        isAdmin: hasAdminRole(senderParticipant),
        isSuperAdmin: senderParticipant?.admin === "superadmin",
    };
}

module.exports = { normalizeJid, matchesAnyIdentity, hasAdminRole, getGroupAdminFlags };
