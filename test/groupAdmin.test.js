"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { getGroupAdminFlags } = require("../mayel/groupAdmin");

test("recognizes the bot as admin when metadata links its PN to its LID", () => {
    const flags = getGroupAdminFlags(
        [{ id: "12345@lid", pn: "2348012345678@s.whatsapp.net", admin: "admin" }],
        ["2348012345678:4@s.whatsapp.net"], [],
    );
    assert.equal(flags.isBotAdmin, true);
});

test("recognizes device-qualified LID identities", () => {
    const flags = getGroupAdminFlags(
        [{ id: "12345@lid", pn: "2348012345678@s.whatsapp.net", admin: "superadmin" }],
        ["12345:2@lid"], [],
    );
    assert.equal(flags.isBotAdmin, true);
});

test("recognizes the bot by a device-qualified PN", () => {
    const flags = getGroupAdminFlags(
        [{ id: "2348012345678:7@s.whatsapp.net", admin: "admin" }],
        ["2348012345678@s.whatsapp.net"], [],
    );
    assert.equal(flags.isBotAdmin, true);
});

test("does not treat a normal member as an admin", () => {
    const flags = getGroupAdminFlags(
        [{ id: "2348012345678@s.whatsapp.net", admin: null }],
        ["2348012345678@s.whatsapp.net"], [],
    );
    assert.equal(flags.isBotAdmin, false);
});

test("detects sender admin and superadmin status through PN/LID mapping", () => {
    const flags = getGroupAdminFlags(
        [{ id: "9988@lid", pn: "2348012345678@s.whatsapp.net", admin: "superadmin" }],
        [], ["2348012345678:1@s.whatsapp.net"],
    );
    assert.equal(flags.isAdmin, true);
    assert.equal(flags.isSuperAdmin, true);
});
