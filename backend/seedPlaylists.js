
import dotenv from "dotenv";
import mongoose from "mongoose";
import Playlist from "./src/models/Playlist.js";
import Language from "./src/models/Language.js";

dotenv.config();

async function seedPlaylists() {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is missing from .env");
    }

    await mongoose.connect(process.env.MONGODB_URI);

    const languages = await Language.find().lean();

    if (languages.length === 0) {
      throw new Error("No languages found. Check the CodeQuest database.");
    }

    const playlists = languages.map((language) => ({
      languageSlug: language.slug,
      languageName: language.name,
      title: `${language.name} complete course playlist`,
      description: `Find complete ${language.name} courses and beginner-friendly lectures on YouTube.`,
      playlistUrl: `https://www.youtube.com/results?search_query=${encodeURIComponent(
        `${language.name} programming complete course playlist for beginners`
      )}`,
      playlistId: "",
      level: "Beginner",
      active: true
    }));

    // Update existing playlist records or insert missing ones.
    // This does not delete users, languages, lessons, or quizzes.
    for (const playlist of playlists) {
      await Playlist.findOneAndUpdate(
        { languageSlug: playlist.languageSlug },
        { $set: playlist },
        { upsert: true, new: true, runValidators: true }
      );
    }

    console.log(`Successfully added/updated ${playlists.length} playlist records.`);
  } catch (error) {
    console.error("Playlist seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedPlaylists();
