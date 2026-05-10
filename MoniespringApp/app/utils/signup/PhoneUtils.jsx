import { FormatDisplay } from "./FormatDisplay";

// Cleans and formats any phone input
export const cleanAndFormatPhone = (input) => {
  const digitsOnly = input.replace(/\D/g, "").slice(0, 11); 
  return FormatDisplay(digitsOnly);
};
