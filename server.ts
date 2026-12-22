import express from 'express';
import { exec } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { promisify } from 'node:util';
import AdmZip from 'adm-zip';

const execAsync = promisify(exec);

const PORT = Number(process.env.PORT) || 3000;
const BASE_DIR = process.cwd();

const REPO_OWNER = 'Ates181';
const REPO_NAME = 'KanaFlow';
const BRANCH = 'main';
const VERSION_URL = `https://raw.githubusercontent.com/${REPO_OWNER}/${REPO_NAME}/${BRANCH}/version.txt`;
const ZIP_URL = `https://github.com/${REPO_OWNER}/${REPO_NAME}/archive/refs/heads/${BRANCH}.zip`;

const PLAYLIST_CACHE_SPECS = [
  { id: 'builtin_rain', folder: 'rain', expectedFile: 'lofi_music.mp3' },
  { id: 'builtin_tokyo', folder: 'tokyo_lofi', expectedFile: 'tokyo_lofi.mp3' },
  { id: 'builtin_bamboo', folder: 'japanese_bamboo', expectedFile: 'japanese_bamboo.mp3' },
  { id: 'builtin_funky', folder: 'tokyo_funky_lofi', expectedFile: 'tokyo_funky_lofi.mp3' },
] as const;

const ALLOWED_FOLDERS = new Set<string>([
  ...PLAYLIST_CACHE_SPECS.map((s) => s.folder),
  '_root',
]);

const AUDIO_EXT_RE = /\.(mp3|wav|ogg|m4a)$/i;
const BUILTIN_EXPECTED_FILES = new Set<string>(
  PLAYLIST_CACHE_SPECS.map((s) => s.expectedFile.toLowerCase())
);

function resolveLofiCacheBases(): string[] {
  const candidates = [path.resolve(BASE_DIR, 'lofi_cache')];
  return candidates.filter((dir) => fs.existsSync(dir) && fs.statSync(dir).isDirectory());
}

function getLocalVersion(): string {
  const versionPath = path.resolve(BASE_DIR, 'version.txt');
  if (fs.existsSync(versionPath)) {
    try {
      const content = fs.readFileSync(versionPath, 'utf-8').trim();
      if (content) return content;
    } catch {
      // fallback
    }
  }
  const pkgPath = path.resolve(BASE_DIR, 'package.json');
  if (fs.existsSync(pkgPath)) {
    try {
      const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf-8')) as { version?: string };
      if (pkg.version) return `N5-v${pkg.version}`;
    } catch {
      // fallback
    }
  }
  return 'N5-v2.1.1';
}

function parseVersionTuple(verStr: string): [number, number, number] {
  let cleaned = verStr.trim();
  if (cleaned.toLowerCase().startsWith('n5-')) {
    cleaned = cleaned.slice(3);
  }
  cleaned = cleaned.replace(/^[vV]+/, '').trim();
  const parts = cleaned.split('.').map((part) => {
    const digits = part.replace(/\D/g, '');
    return digits ? Number(digits) : 0;
  });
  return [parts[0] ?? 0, parts[1] ?? 0, parts[2] ?? 0];
}

function isRemoteNewer(remoteVer: string, localVer: string): boolean {
  const r = parseVersionTuple(remoteVer);
  const l = parseVersionTuple(localVer);
  for (let i = 0; i < 3; i += 1) {
    if (r[i] > l[i]) return true;
    if (r[i] < l[i]) return false;
  }
  return false;
}

interface TrackEntry {
  title: string;
  fileName: string;
  url: string;
}

interface ServerPlaylistMap {
  [key: string]: {
    mode: 'empty' | 'single' | 'multi';
    tracks: TrackEntry[];
  };
}

interface LofiLibraryResult {
  cacheFound: boolean;
  anyFilesFound: boolean;
  foundScope: 'lofi_cache' | 'none';
  playlists: ServerPlaylistMap;
}

function scanLofiCacheOnly(): LofiLibraryResult {
  const bases = resolveLofiCacheBases();
  const playlists: ServerPlaylistMap = {};
  let anyFilesFound = false;

  for (const spec of PLAYLIST_CACHE_SPECS) {
    let matchedMode: 'empty' | 'single' | 'multi' = 'empty';
    let matchedTracks: TrackEntry[] = [];

    for (const base of bases) {
      const subDir = path.resolve(base, spec.folder);
      if (subDir.startsWith(base + path.sep) && fs.existsSync(subDir) && fs.statSync(subDir).isDirectory()) {
        const files = fs
          .readdirSync(subDir)
          .filter((name) => AUDIO_EXT_RE.test(name) && !name.startsWith('.'))
          .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

        if (files.length > 0) {
          matchedMode = files.length > 1 ? 'multi' : 'single';
          matchedTracks = files.map((fileName) => ({
            title: fileName.replace(AUDIO_EXT_RE, '').replace(/_/g, ' ').trim(),
            fileName,
            url: `/lofi-media/${encodeURIComponent(spec.folder)}/${encodeURIComponent(fileName)}`,
          }));
          anyFilesFound = true;
          break;
        }
      }

      const rootAudio = path.resolve(base, spec.expectedFile);
      if (
        rootAudio.startsWith(base + path.sep) &&
        fs.existsSync(rootAudio) &&
        fs.statSync(rootAudio).isFile()
      ) {
        matchedMode = 'single';
        matchedTracks = [
          {
            title: spec.expectedFile.replace(AUDIO_EXT_RE, '').replace(/_/g, ' ').trim(),
            fileName: spec.expectedFile,
            url: `/lofi-media/_root/${encodeURIComponent(spec.expectedFile)}`,
          },
        ];
        anyFilesFound = true;
        break;
      }
    }

    playlists[spec.id] = {
      mode: matchedMode,
      tracks: matchedTracks,
    };
  }

  // Also collect any extra custom-named audio files placed directly inside root lofi_cache/
  // Strictly exclude the 4 built-in filenames so they never duplicate into the user playlist
  const seenRootNames = new Set<string>();
  const rootFiles: string[] = [];
  for (const base of bases) {
    try {
      const entries = fs.readdirSync(base, { withFileTypes: true });
      for (const entry of entries) {
        if (
          entry.isFile() &&
          AUDIO_EXT_RE.test(entry.name) &&
          !entry.name.startsWith('.') &&
          !BUILTIN_EXPECTED_FILES.has(entry.name.toLowerCase())
        ) {
          if (!seenRootNames.has(entry.name)) {
            seenRootNames.add(entry.name);
            rootFiles.push(entry.name);
          }
        }
      }
    } catch {
      // ignore unreadable directory
    }
  }
  rootFiles.sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  const rootTracks: TrackEntry[] = rootFiles.map((fileName) => ({
    title: fileName.replace(AUDIO_EXT_RE, '').replace(/_/g, ' ').trim(),
    fileName,
    url: `/lofi-media/_root/${encodeURIComponent(fileName)}`,
  }));
  if (rootTracks.length > 0) {
    anyFilesFound = true;
  }
  playlists['custom_root'] = {
    mode: rootTracks.length > 1 ? 'multi' : rootTracks.length === 1 ? 'single' : 'empty',
    tracks: rootTracks,
  };

  return {
    cacheFound: bases.length > 0,
    anyFilesFound,
    foundScope: anyFilesFound ? 'lofi_cache' : 'none',
    playlists,
  };
}

function scanLofiLibrary(): LofiLibraryResult {
  return scanLofiCacheOnly();
}

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);

  app.get('/api/lofi-library', (_req, res) => {
    res.json(scanLofiLibrary());
  });

  app.get('/lofi-media/:folder/:fileName', (req, res) => {
    const { folder, fileName } = req.params;
    if (!ALLOWED_FOLDERS.has(folder)) {
      res.status(404).end();
      return;
    }
    if (!fileName || path.basename(fileName) !== fileName || !AUDIO_EXT_RE.test(fileName)) {
      res.status(400).end();
      return;
    }

    const bases = resolveLofiCacheBases();
    for (const base of bases) {
      const targetDir = folder === '_root' ? base : path.resolve(base, folder);
      if (folder !== '_root' && !targetDir.startsWith(base + path.sep)) {
        continue;
      }
      const resolvedFile = path.resolve(targetDir, fileName);
      if (!resolvedFile.startsWith(targetDir + path.sep)) {
        continue;
      }
      if (fs.existsSync(resolvedFile) && fs.statSync(resolvedFile).isFile()) {
        res.sendFile(resolvedFile);
        return;
      }
    }

    res.status(404).end();
  });

  app.get('/api/version/status', async (_req, res) => {
    const localVersion = getLocalVersion();
    try {
      const resp = await fetch(VERSION_URL, {
        headers: { 'User-Agent': 'KanaFlow-Updater' },
        signal: AbortSignal.timeout(5000),
      });
      if (resp.status === 404) {
        res.json({ status: 'not_found', localVersion, remoteVersion: localVersion });
        return;
      }
      if (!resp.ok) {
        res.json({ status: 'offline', localVersion, remoteVersion: localVersion });
        return;
      }
      const remoteVersion = (await resp.text()).trim();
      if (!remoteVersion) {
        res.json({ status: 'not_found', localVersion, remoteVersion: localVersion });
        return;
      }
      const status = isRemoteNewer(remoteVersion, localVersion) ? 'update_available' : 'up_to_date';
      res.json({ status, localVersion, remoteVersion });
    } catch {
      res.json({ status: 'offline', localVersion, remoteVersion: localVersion });
    }
  });

  app.get('/api/version/update-stream', async (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    const sendEvent = (payload: Record<string, unknown>) => {
      if (!res.writableEnded) {
        res.write(`data: ${JSON.stringify(payload)}\n\n`);
      }
    };

    const controller = new AbortController();
    req.on('close', () => controller.abort());

    try {
      sendEvent({
        stage: 'downloading',
        progress: 2,
        downloadedMB: '0.0',
        totalMB: '0.0',
        message: 'Connecting to GitHub (Ates181/KanaFlow)...',
      });

      const response = await fetch(ZIP_URL, {
        headers: { 'User-Agent': 'KanaFlow-Updater' },
        signal: controller.signal,
      });

      if (!response.ok || !response.body) {
        throw new Error(`GitHub download failed (${response.status})`);
      }

      const totalBytes = Number(response.headers.get('content-length') || 0);
      const reader = response.body.getReader();
      const chunks: Uint8Array[] = [];
      let downloadedBytes = 0;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value) {
          chunks.push(value);
          downloadedBytes += value.byteLength;
          const dlMB = (downloadedBytes / (1024 * 1024)).toFixed(1);
          const totMB = totalBytes > 0 ? (totalBytes / (1024 * 1024)).toFixed(1) : '?';
          const pct = totalBytes > 0 ? Math.min(55, Math.round((downloadedBytes / totalBytes) * 55)) : 28;
          sendEvent({
            stage: 'downloading',
            progress: pct,
            downloadedMB: dlMB,
            totalMB: totMB,
            message:
              totalBytes > 0
                ? `Downloading package: ${dlMB} / ${totMB} MB`
                : `Downloading package: ${dlMB} MB...`,
          });
        }
      }

      sendEvent({
        stage: 'extracting',
        progress: 58,
        message: 'Extracting update archive...',
      });

      const combined = Buffer.concat(chunks.map((c) => Buffer.from(c)));
      const zip = new AdmZip(combined);
      const entries = zip.getEntries().filter((entry) => !entry.isDirectory);

      // Preserve local audio, portable runtime, window geometry, & profile data
      const preserveTopSegments = new Set([
        'lofi_cache',
        'runtime',
        'node_modules',
        '.git',
        'kanaflow_profile.json',
        'kanaflow_window_state.json',
        'custom_playlists.json',
      ]);

      const writeJobs: { entry: AdmZip.IZipEntry; destPath: string; relPath: string }[] = [];

      for (const entry of entries) {
        const normalizedEntry = entry.entryName.replace(/\\/g, '/');
        const slashIdx = normalizedEntry.indexOf('/');
        const relPath = slashIdx >= 0 ? normalizedEntry.slice(slashIdx + 1) : normalizedEntry;
        if (!relPath || relPath.startsWith('.git/')) continue;

        const firstSeg = relPath.split('/')[0];
        if (preserveTopSegments.has(firstSeg)) {
          continue;
        }

        const destPath = path.resolve(BASE_DIR, relPath);
        if (!destPath.startsWith(BASE_DIR + path.sep)) {
          continue;
        }
        writeJobs.push({ entry, destPath, relPath });
      }

      const totalFiles = writeJobs.length;
      for (let i = 0; i < totalFiles; i += 1) {
        const job = writeJobs[i];
        fs.mkdirSync(path.dirname(job.destPath), { recursive: true });
        fs.writeFileSync(job.destPath, job.entry.getData());

        if (i % 5 === 0 || i === totalFiles - 1) {
          const pct = 58 + Math.round(((i + 1) / Math.max(1, totalFiles)) * 42);
          sendEvent({
            stage: 'installing',
            progress: Math.min(99, pct),
            currentFile: job.relPath,
            currentIndex: i + 1,
            totalFiles,
            message: `Installing (${i + 1}/${totalFiles}): ${job.relPath}`,
          });
        }
      }

      if (process.env.NODE_ENV === 'production') {
        sendEvent({
          stage: 'installing',
          progress: 99,
          message: 'Rebuilding offline desktop bundle...',
        });
        try {
          await execAsync('npm run build', { cwd: BASE_DIR, timeout: 120000 });
        } catch {
          // If rebuild fails, user can still relaunch via Launch_KanaFlow.bat
        }
      }

      sendEvent({
        stage: 'complete',
        progress: 100,
        totalFiles,
        message: `Update complete! (${totalFiles} files updated • lofi_cache preserved)`,
      });
      res.end();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Update failed';
      sendEvent({ stage: 'error', progress: 0, message: msg });
      res.end();
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(BASE_DIR, 'dist');
    app.use(express.static(distDir));
    app.use((_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`KanaFlow local server listening on http://localhost:${PORT}`);
  });
}

startServer();
