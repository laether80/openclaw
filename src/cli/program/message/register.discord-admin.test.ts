// Discord admin registration tests cover CLI command/action option wiring.
import { Command } from "commander";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { MessageCliHelpers } from "./helpers.js";
import { registerMessageDiscordAdminCommands } from "./register.discord-admin.js";

function createHelpers(runMessageAction: MessageCliHelpers["runMessageAction"]): MessageCliHelpers {
  return {
    withMessageBase: (command) => command.option("--channel <channel>", "Channel"),
    withMessageTarget: (command) => command.option("-t, --target <dest>", "Target"),
    withRequiredMessageTarget: (command) => command.requiredOption("-t, --target <dest>", "Target"),
    runMessageAction,
  };
}

function firstMessageActionCall(runMessageAction: { mock: { calls: unknown[][] } }) {
  return runMessageAction.mock.calls[0] as [string, Record<string, unknown>] | undefined;
}

describe("registerMessageDiscordAdminCommands", () => {
  const runMessageAction = vi.fn(
    async (_action: string, _opts: Record<string, unknown>) => undefined,
  );

  beforeEach(() => {
    runMessageAction.mockClear();
  });

  async function parseDiscordAdminCommand(args: string[]) {
    const message = new Command().exitOverride();
    registerMessageDiscordAdminCommands(message, createHelpers(runMessageAction));
    await message.parseAsync(args, { from: "user" });
    return firstMessageActionCall(runMessageAction);
  }

  it("registers channel create with Discord channel options", async () => {
    const call = await parseDiscordAdminCommand([
      "channel",
      "create",
      "--channel",
      "discord",
      "--guild-id",
      "guild-1",
      "--name",
      "support",
      "--channel-type",
      "0",
      "--type",
      "15",
      "--parent-id",
      "cat-1",
      "--topic",
      "Support queue",
      "--position",
      "3",
      "--nsfw",
    ]);

    expect(call?.[0]).toBe("channel-create");
    expect(call?.[1]).toMatchObject({
      channel: "discord",
      guildId: "guild-1",
      name: "support",
      channelType: "0",
      type: "15",
      parentId: "cat-1",
      topic: "Support queue",
      position: "3",
      nsfw: true,
    });
  });

  it("registers channel edit with thread and category options", async () => {
    const call = await parseDiscordAdminCommand([
      "channel",
      "edit",
      "--channel-id",
      "chan-1",
      "--name",
      "renamed",
      "--clear-parent",
      "--rate-limit-per-user",
      "5",
      "--archived",
      "--locked",
      "--auto-archive-duration",
      "1440",
      "--available-tags",
      '[{"name":"Bug"}]',
    ]);

    expect(call?.[0]).toBe("channel-edit");
    expect(call?.[1]).toMatchObject({
      channelId: "chan-1",
      name: "renamed",
      clearParent: true,
      rateLimitPerUser: "5",
      archived: true,
      locked: true,
      autoArchiveDuration: "1440",
      availableTags: '[{"name":"Bug"}]',
    });
  });

  it.each([
    {
      args: ["channel", "delete", "--channel-id", "chan-1"],
      action: "channel-delete",
      expected: { channelId: "chan-1" },
    },
    {
      args: [
        "channel",
        "move",
        "--guild-id",
        "guild-1",
        "--channel-id",
        "chan-1",
        "--parent-id",
        "cat-1",
        "--clear-parent",
        "--position",
        "2",
      ],
      action: "channel-move",
      expected: {
        guildId: "guild-1",
        channelId: "chan-1",
        parentId: "cat-1",
        clearParent: true,
        position: "2",
      },
    },
    {
      args: ["category", "create", "--guild-id", "guild-1", "--name", "Core", "--position", "1"],
      action: "category-create",
      expected: { guildId: "guild-1", name: "Core", position: "1" },
    },
    {
      args: ["category", "edit", "--category-id", "cat-1", "--name", "Ops", "--position", "1"],
      action: "category-edit",
      expected: { categoryId: "cat-1", name: "Ops", position: "1" },
    },
    {
      args: ["category", "delete", "--category-id", "cat-1"],
      action: "category-delete",
      expected: { categoryId: "cat-1" },
    },
  ])("registers $action", async ({ args, action, expected }) => {
    const call = await parseDiscordAdminCommand(args);

    expect(call?.[0]).toBe(action);
    expect(call?.[1]).toMatchObject(expected);
  });
});
