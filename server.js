import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import SpotifyWebApi from "spotify-web-api-node";
import ytdl from "ytdl-core";
import ytSearch from "yt-search";
import ffmpeg from "ffmpeg-static";
import { spawn } from "child_process";
import { mkdirSync, existsSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const downloadsDir = join(__dirname, "downloads");
if (!existsSync(downloadsDir)) mkdirSync(downloadsDir, { recursive: true });

dotenv.config();

const app = express();

app.use(cors({
    origin: "http://127.0.0.1:5173",
    credentials: true,
}));
app.use(express.json());

const spotifyApi = new SpotifyWebApi({
    clientId: process.env.SPOTIFY_CLIENT_ID,
    clientSecret: process.env.SPOTIFY_CLIENT_SECRET,
    redirectUri: process.env.REDIRECT_URI,
});

let tokenExpiresAt = 0;

const refreshTokenIfExpired = async () => {
    if (!spotifyApi.getAccessToken()) return false;
    if (Date.now() < tokenExpiresAt) return true;

    try {
        const data = await spotifyApi.refreshAccessToken();
        spotifyApi.setAccessToken(data.body.access_token);
        tokenExpiresAt = Date.now() + data.body.expires_in * 1000;
        console.log("Token auto-refreshed. Expires in:", data.body.expires_in, "seconds");
        return true;
    } catch {
        return false;
    }
};

const requireAuth = async (req, res, next) => {
    if (!spotifyApi.getAccessToken()) {
        return res.status(401).json({ error: "Not authenticated. Visit /login first." });
    }

    const valid = await refreshTokenIfExpired();
    if (!valid) {
        return res.status(401).json({ error: "Session expired. Visit /login again." });
    }

    next();
};

app.get("/debug-playlist/:id", requireAuth, async (req, res) => {
    try {
        const token = spotifyApi.getAccessToken();
        const resp = await fetch(`https://api.spotify.com/v1/playlists/${req.params.id}`, {
            headers: { Authorization: `Bearer ${token}` },
        });
        const text = await resp.text();
        res.json({ status: resp.status, body: text });
    } catch (e) {
        res.json({ error: e.message });
    }
});

app.get("/debug-token", async (req, res) => {
    const token = spotifyApi.getAccessToken();
    if (!token) return res.json({ token: null });
    try {
        const resp = await fetch("https://api.spotify.com/v1/me", {
            headers: { Authorization: `Bearer ${token}` },
        });
        const body = await resp.json();
        res.json({ status: resp.status, body });
    } catch (e) {
        res.json({ error: e.message });
    }
});

const scopes = [
    "playlist-read-private",
    "playlist-read-collaborative",
    "user-read-private",
    "user-read-email",
];

app.get("/login", (req, res) => {
    const authUrl = spotifyApi.createAuthorizeURL(scopes);
    res.redirect(authUrl);
});

app.get("/callback", async (req, res) => {
    const code = req.query.code;

    try {
        const data = await spotifyApi.authorizationCodeGrant(code);

        spotifyApi.setAccessToken(data.body.access_token);
        spotifyApi.setRefreshToken(data.body.refresh_token);
        tokenExpiresAt = Date.now() + data.body.expires_in * 1000;

        console.log("Access token set. Expires in:", data.body.expires_in, "seconds");

        res.redirect("http://127.0.0.1:5173");
    } catch (err) {
        console.error("Auth error:", err.message, err.statusCode, err.body);
        res.status(500).send("Auth error: " + err.message);
    }
});

app.get("/me", requireAuth, async (req, res) => {
    try {
        const token = spotifyApi.getAccessToken();
        const resp = await fetch("https://api.spotify.com/v1/me", {
            headers: { Authorization: `Bearer ${token}` },
        });
        if (!resp.ok) {
            const text = await resp.text();
            console.error("/me failed:", resp.status, text);
            return res.json({ id: "user", display_name: "Spotify User (mock)" });
        }
        const data = await resp.json();
        res.json(data);
    } catch {
        res.json({ id: "user", display_name: "Spotify User (mock)" });
    }
});

app.get("/playlists", requireAuth, async (req, res) => {
    try {
        let allPlaylists = [];
        let url = `https://api.spotify.com/v1/me/playlists?limit=50`;
        const token = spotifyApi.getAccessToken();

        while (url && allPlaylists.length < 2000) {
            const resp = await fetch(url, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (!resp.ok) {
                const text = await resp.text();
                return res.status(resp.status).json({ error: text });
            }
            const data = await resp.json();
            allPlaylists = allPlaylists.concat(data.items || []);
            url = data.next;
        }

        const items = allPlaylists.map((p) => ({
            id: p.id,
            name: p.name,
            images: p.images,
            owner: p.owner?.display_name || p.owner?.id,
            tracks: p.tracks?.total || 0,
        }));
        res.json(items);
    } catch (err) {
        console.error("/playlists error:", err.statusCode, err.body || err.message);
        res.status(500).json({ error: err.message || "Failed to fetch playlists" });
    }
});

app.get("/playlist/:id", requireAuth, async (req, res) => {
    try {
        const token = spotifyApi.getAccessToken();
        const resp = await fetch(`https://api.spotify.com/v1/playlists/${req.params.id}`, {
            headers: { Authorization: `Bearer ${token}` },
        });
        if (!resp.ok) {
            const text = await resp.text();
            console.error(`/playlist/${req.params.id} raw:`, resp.status, text);
            return res.status(resp.status).json({ error: text });
        }
        const data = await resp.json();
        const items = data.tracks?.items || [];
        const tracks = items
            .filter((item) => item.track)
            .map((item) => ({
                name: item.track.name,
                artist: item.track.artists[0]?.name || "Unknown",
            }));
        res.json(tracks);
    } catch (err) {
        console.error("/playlist/:id error:", err.message);
        res.status(500).json({ error: err.message || "Failed to fetch tracks" });
    }
});

// Endpoint to manually refresh the access token
app.get("/refresh", async (req, res) => {
    try {
        const data = await spotifyApi.refreshAccessToken();
        spotifyApi.setAccessToken(data.body.access_token);
        tokenExpiresAt = Date.now() + data.body.expires_in * 1000;
        console.log("Token refreshed. Expires in:", data.body.expires_in, "seconds");
        res.json({ success: true, expires_in: data.body.expires_in });
    } catch (err) {
        console.log(err);
        res.status(500).json({ error: "Failed to refresh token" });
    }
});

app.post("/download", async (req, res) => {
    const { artist, title } = req.body;
    const query = `${artist} - ${title}`;

    try {
        const searchResult = await ytSearch(query);
        const video = searchResult.videos[0];
        if (!video) throw new Error("No video found");

        const safeName = `${artist} - ${title}`.replace(/[<>:"/\\|?*]/g, "_");
        const outputPath = join(downloadsDir, `${safeName}.mp3`);

        const stream = ytdl(video.url, { filter: "audioonly" });
        const ffmpegProcess = spawn(ffmpeg, [
            "-y",
            "-nostdin",
            "-i", "pipe:0",
            "-f", "mp3",
            "-ab", "192k",
            outputPath,
        ]);

        stream.pipe(ffmpegProcess.stdin);
        let stderr = "";
        ffmpegProcess.stderr.on("data", (d) => { stderr += d; });

        ffmpegProcess.on("close", (code) => {
            if (code !== 0) {
                return res.status(500).json({ error: "Conversion failed", stderr });
            }
            res.json({ success: true, file: `${safeName}.mp3` });
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

app.use((err, req, res) => {
    console.error("Unhandled error:", err);
    res.status(500).json({ error: err.message || "Internal server error" });
});

app.listen(3000, () => {
    console.log("Server running on 3000");
});