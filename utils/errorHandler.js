const fs = require('fs');
const path = require('path');
const chalk = require('chalk');

class ErrorHandler {
  constructor() {
    this.errors = [];
    this.errorLog = path.join(__dirname, '../logs/error.log');
    this.ensureLogDirectory();
  }

  ensureLogDirectory() {
    const logDir = path.join(__dirname, '../logs');
    if (!fs.existsSync(logDir)) {
      fs.mkdirSync(logDir, { recursive: true });
    }
  }

  /**
   * Log error with context
   */
  logError(error, context = {}) {
    const errorEntry = {
      timestamp: new Date().toISOString(),
      message: error.message,
      stack: error.stack,
      context,
      type: error.name
    };

    this.errors.push(errorEntry);

    // Write to file
    try {
      const logMessage = `[${errorEntry.timestamp}] ${errorEntry.type}: ${errorEntry.message}\n`;
      fs.appendFileSync(this.errorLog, logMessage);
    } catch (e) {
      console.error('Failed to write error log:', e);
    }

    // Console output
    console.error(
      chalk.bold.gray("[") +
      chalk.bold.red("ERROR") +
      chalk.bold.gray("] ") +
      chalk.bold.redBright(error.message)
    );

    if (context && Object.keys(context).length > 0) {
      console.error(chalk.gray("Context:"), context);
    }

    return errorEntry;
  }

  /**
   * Handle command execution errors
   */
  handleCommandError(error, commandName, userId, threadID) {
    return this.logError(error, {
      type: 'COMMAND_ERROR',
      command: commandName,
      userId,
      threadID
    });
  }

  /**
   * Handle API errors
   */
  handleAPIError(error, endpoint, method) {
    return this.logError(error, {
      type: 'API_ERROR',
      endpoint,
      method
    });
  }

  /**
   * Handle connection errors
   */
  handleConnectionError(error, service) {
    return this.logError(error, {
      type: 'CONNECTION_ERROR',
      service
    });
  }

  /**
   * Get error statistics
   */
  getErrorStats() {
    const stats = {
      totalErrors: this.errors.length,
      errorsByType: {},
      recentErrors: this.errors.slice(-10)
    };

    this.errors.forEach(error => {
      stats.errorsByType[error.type] = (stats.errorsByType[error.type] || 0) + 1;
    });

    return stats;
  }

  /**
   * Clear old error logs
   */
  clearOldLogs(daysOld = 7) {
    try {
      if (!fs.existsSync(this.errorLog)) return;

      const content = fs.readFileSync(this.errorLog, 'utf8');
      const lines = content.split('\n');
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - daysOld);

      const filteredLines = lines.filter(line => {
        if (!line) return false;
        const match = line.match(/\[(\d{4}-\d{2}-\d{2})/);
        if (!match) return true;
        
        const lineDate = new Date(match[1]);
        return lineDate > cutoffDate;
      });

      fs.writeFileSync(this.errorLog, filteredLines.join('\n'));
    } catch (error) {
      console.error('Error clearing old logs:', error);
    }
  }

  /**
   * Format error for user display
   */
  formatErrorMessage(error, isDev = false) {
    if (isDev) {
      return `❌ Error: ${error.message}\n\nStack: ${error.stack}`;
    }
    
    return `❌ เกิดข้อผิดพลาด: ${error.message}`;
  }
}

module.exports = new ErrorHandler();
