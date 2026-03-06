import fs from "fs";
import path from "path";

const logDirPath = path.join(process.cwd(), "logs");
const logFilePath = path.join(logDirPath, "token-invalid-log.json");

export const logInvalidAccess = (entry) => {
  try {
    const logEntry = {
      timestamp: new Date().toISOString(),
      ...entry,
    };

    // ✅ Ensure log directory exists
    if (!fs.existsSync(logDirPath)) {
      fs.mkdirSync(logDirPath, { recursive: true });
    }

    // ✅ Ensure log file exists
    if (!fs.existsSync(logFilePath)) {
      fs.writeFileSync(logFilePath, "[]", { flag: "w" });
    }

    fs.readFile(logFilePath, "utf-8", (readErr, data) => {
      let logs = [];

      if (!readErr && data) {
        try {
          logs = JSON.parse(data);
          if (!Array.isArray(logs)) logs = [];
        } catch {
          logs = [];
        }
      }

      logs.push(logEntry);

      fs.writeFile(logFilePath, JSON.stringify(logs, null, 2), (writeErr) => {
        if (writeErr) {
          console.error("Log write error (ignored):", writeErr.message);
        }
      });
    });
  } catch (err) {
    console.error("Logging failed (ignored):", err.message);
  }
};
