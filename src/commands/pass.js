const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require("discord.js");
const { lookupGamePass } = require("../services/roblox");

const command = new SlashCommandBuilder()
  .setName("pass")
  .setDescription("Look up a Roblox game pass")
  .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
  .addSubcommand((subcommand) =>
    subcommand
      .setName("lookup")
      .setDescription("Find the Game Pass link and, if available, its experience link")
      .addStringOption((option) =>
        option
          .setName("id")
          .setDescription("Roblox Game Pass ID")
          .setRequired(true)
          .setMinLength(1)
          .setMaxLength(20)
      )
  );

async function execute(interaction) {
  if (!interaction.memberPermissions?.has(PermissionFlagsBits.Administrator)) {
    return interaction.reply({
      content: "You don't have permission to use this command.",
      ephemeral: true
    });
  }

  const passId = interaction.options.getString("id", true).trim();

  if (!/^\d{1,20}$/.test(passId) || /^0+$/.test(passId)) {
    return interaction.reply({
      content: "올바른 Game Pass ID를 입력해 주세요. 숫자만 입력할 수 있습니다.",
      ephemeral: true
    });
  }

  await interaction.deferReply();

  try {
    const result = await lookupGamePass(passId);

    const embed = new EmbedBuilder()
      .setColor(0x5865f2)
      .setTitle("Roblox Lookup")
      .addFields({
        name: "Game Pass Link",
        value: `[Open Game Pass](<${result.passUrl}>)`,
        inline: false
      });

    if (result.gameUrl) {
      embed.addFields({
        name: "Game Link",
        value: `[Open Game](<${result.gameUrl}>)`,
        inline: false
      });
    } else {
      embed.addFields({
        name: "Game Link",
        value: "게임 링크를 페이지에서 확인하지 못했습니다.",
        inline: false
      });
    }

    return interaction.editReply({ embeds: [embed] });
  } catch (error) {
    console.error("[Pass Lookup]", error);
    return interaction.editReply({
      content: error.message || "조회 중 오류가 발생했습니다."
    });
  }
}

module.exports = { command, execute };
