// Web Worker for processing log files without blocking the main thread

export interface LogStats {
  totalLines: number;
  statusCodes: Record<string, number>;
  topIPs: Record<string, number>;
  methods: Record<string, number>;
  errors404: number;
  progress: number; // 0 to 100
}

const CHUNK_SIZE = 1024 * 1024; // 1MB chunks

self.onmessage = async (e: MessageEvent) => {
  const file: File = e.data.file;
  
  if (!file) {
    self.postMessage({ error: 'No file provided' });
    return;
  }

  const stats: LogStats = {
    totalLines: 0,
    statusCodes: {},
    topIPs: {},
    methods: {},
    errors404: 0,
    progress: 0
  };

  let offset = 0;
  let leftover = '';

  const reportProgress = () => {
    stats.progress = Math.round((offset / file.size) * 100);
    // Send a structured clone copy
    self.postMessage({ type: 'progress', stats: { ...stats } });
  };

  const processLines = (lines: string[]) => {
    for (let i = 0; i < lines.length - 1; i++) { // Skip last element as it might be incomplete (leftover)
      const line = lines[i];
      if (!line.trim()) continue;

      stats.totalLines++;

      // Extremely basic Nginx/Apache combined log parser regex
      // Format: [VHOST] IP - - [Date] "METHOD PATH PROTOCOL" STATUS SIZE "REFERER" "UA"
      const match = line.match(/(\S+) \S+ \S+ \[[^\]]+\] "(\S+) (.*?) \S+" (\d{3}) /);
      if (match) {
        const ip = match[1];
        const method = match[2];
        const status = match[4];

        stats.statusCodes[status] = (stats.statusCodes[status] || 0) + 1;
        stats.topIPs[ip] = (stats.topIPs[ip] || 0) + 1;
        stats.methods[method] = (stats.methods[method] || 0) + 1;

        if (status === '404') {
          stats.errors404++;
        }
      }
    }
  };

  try {
    while (offset < file.size) {
      const chunk = file.slice(offset, offset + CHUNK_SIZE);
      const text = await chunk.text();
      
      const lines = (leftover + text).split('\n');
      leftover = lines.pop() || ''; // Keep the last incomplete line for the next chunk
      
      processLines(lines);
      
      offset += CHUNK_SIZE;
      
      // Throttle progress reports slightly if needed, but for local it's fine
      reportProgress();
    }

    // Process final leftover
    if (leftover.trim()) {
      processLines([leftover, '']); // trailing empty string to force parsing
    }

    stats.progress = 100;
    self.postMessage({ type: 'done', stats });

  } catch (err: any) {
    self.postMessage({ error: err.message || 'Error processing file' });
  }
};
