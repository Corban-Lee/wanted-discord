import winston from "winston";
import chalk from "chalk";
import path from "path";
import fs from "fs";


const LOG_DIR = "./logs";
const IS_PROD = process.env.NODE_ENV === "production";


const deleteLogFile = (filePath: string) => {
    try {
        fs.unlinkSync(filePath);
        logger.info(`Deleted expired log file: ${filePath}`);
    } catch (error) {
        logger.error("Failed to delete expired log file:", error);
    }
}


export const cleanExpiredLogFiles = () => {
    const files = fs.readdirSync(LOG_DIR);
    const now = Date.now();

    const maxAgeMs = 7 * 24 * 60 * 60 * 1000;

    logger.debug(`Deleting log files older than ${maxAgeMs}ms`);

    for (const file of files) {
        const filePath = path.join(LOG_DIR, file);
        const stats = fs.statSync(filePath);

        if (stats.isFile() && now - stats.mtimeMs > maxAgeMs) {
            deleteLogFile(filePath);
        }
    }
}


const { combine, timestamp, errors, printf } = winston.format;
const timestampFormat = "YYYY-MM-DD HH:mm:ss";
const levelColours: Record<string, any> = {
    info: chalk.green,
    warn: chalk.yellow,
    error: chalk.red,
    debug: chalk.magenta,
}


const consoleFormat = combine(
    errors({ stack: true }),
    timestamp({ format: timestampFormat }),
    printf(({ timestamp, level, message }) => {
        const levelColour = levelColours[level] || chalk.white;
    
        level = levelColour(level);
        timestamp = chalk.cyan(timestamp);
        message = chalk.white(message);
    
        return `[${level}] ${timestamp}: ${message}`;
    })
);


const fileFormat = combine(
    errors({ stack: true }),
    timestamp({ format: timestampFormat }),
    printf(({ timestamp, level, message }) => {    
        return `[${level}] ${timestamp}: ${message}`;
    })
);


const sessionTimestamp = new Date().toISOString()
    .replace(/T/, "_")
    .replace(/:/g, "-")
    .replace(/\..+/, "");
const sessionLogFile = path.join(LOG_DIR, `${sessionTimestamp}.log`);


export const logger = winston.createLogger({
    level: process.env.LOG_LEVEL || "info",
    levels: winston.config.syslog.levels,
    transports: [
        new winston.transports.Console({
            level: "debug",
            format: consoleFormat
        }),
        new winston.transports.File({
            filename: sessionLogFile,
            level: IS_PROD ? "info" : "debug",
            format: fileFormat
        })
    ]
});
