import { spawn, ChildProcess } from 'child_process';
import path from 'path';
import fs from 'fs';

// Path to cloudflared executable — bundled in the same directory as this app
function getCloudflarePath(): string {
  // When running as a pkg exe, __dirname points to the exe's directory
  // When running with ts-node in dev, go up from dist/ to root
  const candidates = [
    path.join(path.dirname(process.execPath), 'cloudflared.exe'), // Production .exe case
    path.join(__dirname, '../../dist-exe/cloudflared.exe'),        // dev fallback
    path.join(__dirname, '../cloudflared.exe'),                    // dist/ case
  ];
  return candidates.find(p => fs.existsSync(p)) ?? 'cloudflared'; // system-installed fallback
}

function writePublicUrl(url: string): void {
  try {
    // Write to the same folder as the running process for easy access
    const urlFile = path.join(path.dirname(process.execPath), 'public-url.txt');
    fs.writeFileSync(urlFile, `MyCloud Public URL\n==================\n${url}\n\nOpen this URL in any browser, from anywhere.\nGenerated: ${new Date().toLocaleString()}\n`);
  } catch {
    // Ignore write errors (e.g. read-only file system in dev mode)
  }
}

export function startCloudflareTunnel(port: number): void {
  const cfPath = getCloudflarePath();
  
  console.log('🌐 Starting Cloudflare tunnel...');

  let cf: ChildProcess;
  try {
    cf = spawn(cfPath, ['tunnel', '--url', `http://localhost:${port}`, '--no-autoupdate'], {
      windowsHide: true,
    });
  } catch (err) {
    console.error('❌ Could not launch cloudflared. Ensure cloudflared.exe is in the same folder as mycloud-server.exe');
    return;
  }

  let urlFound = false;

  // Cloudflare prints the tunnel URL to stderr
  const handleData = (data: Buffer) => {
    const text = data.toString();
    if (!urlFound) {
      // Match the https://xxx.trycloudflare.com URL
      const match = text.match(/https:\/\/[a-zA-Z0-9-]+\.trycloudflare\.com/);
      if (match) {
        urlFound = true;
        const url = match[0];
        writePublicUrl(url);

        console.log('\n╔════════════════════════════════════════════════════════╗');
        console.log('║   🌍 MyCloud is now accessible from the internet!      ║');
        console.log(`║   📎 ${url.padEnd(48)} ║`);
        console.log('║                                                        ║');
        console.log('║   Also saved to: public-url.txt                        ║');
        console.log('╚════════════════════════════════════════════════════════╝\n');
      }
    }
  };

  cf.stderr?.on('data', handleData);
  cf.stdout?.on('data', handleData);

  cf.on('error', (err) => {
    console.error('❌ Cloudflare tunnel error:', err.message);
  });

  cf.on('close', (code) => {
    if (code !== 0) {
      console.log('⚠️  Cloudflare tunnel closed. Retrying in 10 seconds...');
      setTimeout(() => startCloudflareTunnel(port), 10_000);
    }
  });

  // Gracefully kill tunnel on app exit
  process.on('exit', () => cf.kill());
  process.on('SIGINT', () => { cf.kill(); process.exit(0); });
  process.on('SIGTERM', () => { cf.kill(); process.exit(0); });
}
