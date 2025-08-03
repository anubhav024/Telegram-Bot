require("dotenv").config();
const { Telegraf } = require("telegraf");
const { ethers } = require("ethers");
const { getTier } = require("./tiers");

const isV6 = typeof ethers.formatUnits === "function";
const formatUnits = isV6 ? ethers.formatUnits : ethers.utils.formatUnits;
const isAddress = isV6 ? ethers.isAddress : ethers.utils.isAddress;
const getChecksumAddress = isV6 ? ethers.getAddress : ethers.utils.getAddress;
const required = ["BOT_TOKEN", "SEPOLIA_RPC_URL", "TOKEN_ADDRESS"];
for (const key of required) {
  if (!process.env[key]) {
    console.error(`ERROR: Missing ${key} in .env`); // fatal if absent
    process.exit(1);
  }
}
console.log("Environment variables loaded (BOT_TOKEN hidden):", {
  SEPOLIA_RPC_URL: process.env.SEPOLIA_RPC_URL,
  TOKEN_ADDRESS: process.env.TOKEN_ADDRESS,
});

const bot = new Telegraf(process.env.BOT_TOKEN);

const provider = new ethers.providers.JsonRpcProvider(process.env.SEPOLIA_RPC_URL);

provider
  .getBlockNumber()
  .then((bn) => console.log("Connected to chain; current block number:", bn))
  .catch((e) => {
    console.error("RPC connectivity failed:", e.message);
    process.exit(1);
  });
const tokenAbi =[
    "function balanceOf(address owner) view returns (uint256)",
    "function decimals() view returns (uint8)",
];

const tokenAddress = process.env.TOKEN_ADDRESS;
const tokenContract = new ethers.Contract(tokenAddress, tokenAbi, provider);

bot.start((ctx) => {
  ctx.reply("Welcome! Send your wallet address to check your tier.");
});

bot.on("text", async (ctx) => {
    
    const address = ctx.message.text.trim().replace(/\s+/g, "");
    console.log("Received address from", ctx.from.username, ":", address);
    if(!ethers.utils.isAddress(address)) {
        return ctx.reply("Invalid address. Please send a valid Ethereum wallet address.");
    }
    console.log("isAddress raw?", isAddress(address));

     let normalized;
  try {
    normalized = getChecksumAddress(address);
  } catch (e) {
    console.error("Normalization/checksum failed:", e.message);
    return ctx.reply("❌ Invalid Ethereum address (checksum/normalization failed).");
  }

    try{
        const balanceRaw = await tokenContract.balanceOf(address);
        const decimals = await tokenContract.decimals();
        const balance = Number(ethers.utils.formatUnits(balanceRaw, decimals));
        const {tier,benefits} = getTier(balance);
        ctx.reply(`Your balance: ${balance} tokens\nTier: ${tier}\nBenefits: ${benefits}`);
    }
    catch(err){
        ctx.reply(`Error fetching balance. Please ensure the address is correct and try again.\n` +
      `(Debug: ${err.message.slice(0, 100)})`);
       
    }
});

bot.launch();