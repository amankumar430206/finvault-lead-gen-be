import isOnline from "is-online";

export const checkOnline = isOnline()
  .then((online) => {
    if (online) {
      console.log("Internet connection is available.", online);
      console.log("Internet connection is available.");
      return true;
    } else {
      console.log("No internet connection.");
      return false;
    }
  })
  .catch((err) => {
    console.error("Error checking internet connection:", err);
  });
