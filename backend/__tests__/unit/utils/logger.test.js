import { describe, it } from "vitest";
import logger from "../../../utils/logger.js";

describe("logger", () => {
  it("should log a message and trigger formatter stack trace parsing", () => {
    logger.info("Test message to trigger formatter");
    logger.error("Simulate error logging");
  });
});
