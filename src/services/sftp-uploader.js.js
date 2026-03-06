// sftpUploader.js
import SFTPClient from "ssh2-sftp-client";
import JSZip from "jszip";
import fetch from "node-fetch";

const sftp = new SFTPClient();

const sftpConfig = {
  host: process.env.SFTP_HOST,
  port: process.env.SFTP_PORT,
  username: process.env.SFTP_USER,
  password: process.env.SFTP_PASS,
  remoteDir: process.env.SFTP_REMOTE_DIR,
};

export const uploadZippedFilesToSFTP = async ({
  files = [], // [{ url, name }]
  zipName = "aml-upload.zip",
}) => {
  try {
    const zip = new JSZip();

    for (const { url, name } of files) {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`Failed to fetch ${name}`);
      const buffer = await res.buffer();
      zip.file(name, buffer);
    }

    const zipBuffer = await zip.generateAsync({ type: "nodebuffer" });
    const remotePath = `${sftpConfig.remoteDir}/${zipName}`;

    await sftp.connect({
      host: sftpConfig.host,
      port: sftpConfig.port,
      username: sftpConfig.username,
      password: sftpConfig.password,
    });

    await sftp.put(zipBuffer, remotePath);
    await sftp.end();

    return { success: true, path: remotePath };
  } catch (err) {
    console.error("❌ SFTP Error:", err.message);
    return { success: false, error: err.message };
  }
};
