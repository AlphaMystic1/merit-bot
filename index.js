require("dotenv").config();
const {
  Client,
  GatewayIntentBits,
  REST,
  Routes,
  SlashCommandBuilder
} = require("discord.js");

const db = require("./db");

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

// ---------------- SLASH COMMANDS ----------------

const commands = [
  new SlashCommandBuilder()
    .setName("merit")
    .setDescription("Merit system commands")

    .addSubcommand(sub =>
      sub
        .setName("give")
        .setDescription("Give merit points to a user")
        .addUserOption(opt =>
          opt.setName("user")
            .setDescription("User to give points to")
            .setRequired(true)
        )
        .addIntegerOption(opt =>
          opt.setName("amount")
            .setDescription("Amount of points to give")
            .setRequired(true)
        )
    )

    .addSubcommand(sub =>
      sub
        .setName("remove")
        .setDescription("Remove merit points from a user")
        .addUserOption(opt =>
          opt.setName("user")
            .setDescription("User to remove points from")
            .setRequired(true)
        )
        .addIntegerOption(opt =>
          opt.setName("amount")
            .setDescription("Amount of points to remove")
            .setRequired(true)
        )
    )

    .addSubcommand(sub =>
      sub
        .setName("profile")
        .setDescription("View a user's merit profile")
        .addUserOption(opt =>
          opt.setName("user")
            .setDescription("User to view (optional)")
            .setRequired(false)
        )
    )

    .addSubcommand(sub =>
      sub
        .setName("leaderboard")
        .setDescription("View top merit members")
    )
].map(cmd => cmd.toJSON());

// ---------------- REGISTER COMMANDS ----------------

const rest = new REST({ version: "10" }).setToken(process.env.TOKEN);

client.once("ready", async () => {
  console.log(`Logged in as ${client.user.tag}`);

  try {
    await rest.put(
      Routes.applicationGuildCommands(
        process.env.CLIENT_ID,
        process.env.GUILD_ID
      ),
      { body: commands }
    );

    console.log("Commands loaded.");
  } catch (err) {
    console.error("Command registration error:", err);
  }
});

// ---------------- COMMAND HANDLER ----------------

client.on("interactionCreate", async (interaction) => {
  if (!interaction.isChatInputCommand()) return;

  const sub = interaction.options.getSubcommand();

  // ---------------- GIVE ----------------
  if (sub === "give") {
    if (!interaction.memberPermissions.has("Administrator")) {
      return interaction.reply({ content: "No permission.", ephemeral: true });
    }

    const user = interaction.options.getUser("user");
    const amount = interaction.options.getInteger("amount");

    await db.addPoints(user.id, amount);

    return interaction.reply(
      `Gave **${amount} merit points** to <@${user.id}>`
    );
  }

  // ---------------- REMOVE ----------------
  if (sub === "remove") {
    if (!interaction.memberPermissions.has("Administrator")) {
      return interaction.reply({ content: "No permission.", ephemeral: true });
    }

    const user = interaction.options.getUser("user");
    const amount = interaction.options.getInteger("amount");

    await db.removePoints(user.id, amount);

    return interaction.reply(
      `Removed **${amount} merit points** from <@${user.id}>`
    );
  }

  // ---------------- PROFILE ----------------
  if (sub === "profile") {
    const user = interaction.options.getUser("user") || interaction.user;

    const data = await db.getUser(user.id);

    return interaction.reply(
      `**Merit Profile**\nUser: <@${user.id}>\nPoints: **${data.points}**`
    );
  }

  // ---------------- LEADERBOARD ----------------
  if (sub === "leaderboard") {
    const top = await db.getLeaderboard();

    let msg = "**Merit Leaderboard**\n\n";

    top.forEach((u, i) => {
      msg += `#${i + 1} <@${u.userId}> — **${u.points}** points\n`;
    });

    return interaction.reply(msg);
  }
});

// ---------------- LOGIN ----------------

client.login(process.env.TOKEN);
