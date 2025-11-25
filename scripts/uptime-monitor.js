const axios = require('axios');

class UptimeMonitor {
  constructor() {
    this.apiUrl = process.env.API_URL;
    this.uptimeRobotKey = process.env.UPTIME_ROBOT_API_KEY;
    this.monitorName = 'Foundation Matchmaker API';
  }

  async checkHealth() {
    try {
      const startTime = Date.now();
      const response = await axios.get(`${this.apiUrl}/health`, {
        timeout: 10000,
        headers: {
          'User-Agent': 'FoundationMatchmaker-Monitor/1.0'
        }
      });
      
      const responseTime = Date.now() - startTime;
      const { status, database, timestamp } = response.data;
      
      console.log(`[${new Date().toISOString()}] Health Check:`, {
        status,
        database,
        responseTime: `${responseTime}ms`,
        timestamp
      });

      // Log to console for Render logs
      if (status !== 'OK' || database !== 'connected') {
        await this.triggerAlert('CRITICAL', `Health Check Failed: Status ${status}, Database ${database}`);
        return false;
      }

      // Warn if response time is slow
      if (responseTime > 2000) {
        await this.triggerAlert('WARNING', `Slow response: ${responseTime}ms`);
      }

      return true;

    } catch (error) {
      const errorMessage = error.response 
        ? `Status: ${error.response.status} - ${error.response.statusText}`
        : error.message;
      
      console.error(`[${new Date().toISOString()}] Health Check Failed:`, errorMessage);
      await this.triggerAlert('CRITICAL', `Health Check Error: ${errorMessage}`);
      return false;
    }
  }

  async triggerAlert(level, message) {
    const timestamp = new Date().toISOString();
    const fullMessage = `[${timestamp}] ${level}: ${message}`;
    
    console.error(fullMessage);
    
    // In production, you could send to:
    // - Slack
    // - Email
    // - SMS
    // - Discord
    
    // Example: Log to file (Render will capture this)
    if (process.env.NODE_ENV === 'production') {
      // These logs will appear in Render's log system
      console.log(`ALERT - ${fullMessage}`);
    }
  }

  startMonitoring(intervalMs = 300000) { // 5 minutes
    console.log(`🚀 Starting uptime monitoring for: ${this.apiUrl}`);
    console.log(`📊 Checking every ${intervalMs / 1000} seconds`);
    
    // Initial check
    this.checkHealth();
    
    // Periodic checks
    this.intervalId = setInterval(() => {
      this.checkHealth();
    }, intervalMs);
  }

  stopMonitoring() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      console.log('🛑 Uptime monitoring stopped');
    }
  }
}

// Start if run directly (for Render background worker)
if (require.main === module) {
  const monitor = new UptimeMonitor();
  
  // Wait for environment to be ready
  setTimeout(() => {
    monitor.startMonitoring();
  }, 10000); // Wait 10 seconds after deploy
  
  // Graceful shutdown
  process.on('SIGINT', () => {
    console.log('🔄 Shutting down monitor...');
    monitor.stopMonitoring();
    process.exit(0);
  });

  process.on('SIGTERM', () => {
    console.log('🔄 Received SIGTERM, shutting down monitor...');
    monitor.stopMonitoring();
    process.exit(0);
  });
}

module.exports = UptimeMonitor;