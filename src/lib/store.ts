import { Platform } from "react-native";

/**
 * App Store Guideline 3.1.1: an iOS app may not sell (or buy back) digital
 * codes, vouchers or currencies used on other platforms outside Apple's
 * In-App Purchase. On iOS we therefore don't offer gift cards (buy or sell),
 * recharge ePINs, exam PINs or betting-wallet funding. Android and the website
 * keep them.
 */
export const IOS_HIDDEN_SERVICES = new Set(["giftcard", "sell", "epins", "education", "betting"]);

export const availableOnThisDevice = (serviceKey: string) =>
  Platform.OS !== "ios" || !IOS_HIDDEN_SERVICES.has(serviceKey);
