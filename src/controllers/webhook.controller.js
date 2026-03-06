import fs from "fs";

import { fileURLToPath } from "url";
import path, { dirname } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export default {
  manageStatus: async (req, res, next) => {
    try {
      const eventData = req.body;
      console.log("Received Webhook Event:", eventData);

      // log webhook when hit
      WebhookLogger(req);

      // Handle different webhook events
      switch (eventData.event_type) {
        case "kyc.status.changed":
          console.log(
            `KYC status changed for ${eventData.entity_id}: ${eventData.status}`
          );
          break;

        case "payment.status.changed":
          console.log(
            `Payment ${eventData.entity_id} status: ${eventData.status}`
          );
          break;

        case "balance.updated":
          console.log(`Balance updated for ${eventData.account_id}`);
          break;

        default:
          console.log("Unhandled webhook event:", eventData.event_type);
      }

      res.status(200).json({
        success: true,
      });
    } catch (err) {
      next(err);
    }
  },
};

const WebhookLogger = (req) => {
  const logFilePath = path.join(__dirname, "../../webhook_logs.json"); // Log file path

  const timestamp = new Date().toISOString();

  // Log entry format
  const logEntry = {
    timestamp,
    event_type: req.body.event_type || "unknown",
    payload: req.body,
  };

  // Check if the log file exists, if not create it
  if (!fs.existsSync(logFilePath)) {
    fs.writeFileSync(logFilePath, JSON.stringify([logEntry], null, 2), "utf8");
  } else {
    // Read existing logs
    fs.readFile(logFilePath, "utf8", (err, data) => {
      let logs = [];

      if (!err && data) {
        try {
          logs = JSON.parse(data);
        } catch (parseError) {
          console.error("Error parsing existing log file:", parseError);
        }
      }

      logs.push(logEntry);

      fs.writeFile(
        logFilePath,
        JSON.stringify(logs, null, 2),
        "utf8",
        (writeErr) => {
          if (writeErr) {
            console.error("Error writing to log file:", writeErr);
          }
        }
      );
    });
  }

  console.log("Webhook received and logged:", logEntry);
};
/**
       * {
  "event_type": "kyc.status.changed",
  "entity_id": "user_12345",
  "status": "verified",
  "occurred_at": "2025-03-28T10:15:00Z"
}

       */
