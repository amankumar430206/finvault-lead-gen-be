export const getWelcomeMessage = () => {
  const welcomeMessages = [
    "Welcome to Mynpte! 😊",
    "Hey there! 😊 Glad you're here.",
    "Welcome back! Let's start. 😊",
    "Hi! Happy to see you. 😊",
    "Good to have you back. 😊",
    "Hey! Mynpte welcomes you. 😊",
    "Welcome! Mynpte's here for you. 😊",
    "Hi there! Portal awaits you. 😊",
    "Portal's open for you! Welcome! 😊",
  ];

  const randomIndex = Math.floor(Math.random() * welcomeMessages.length);
  return welcomeMessages[randomIndex];
};
