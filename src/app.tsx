import { useState, useRef, useEffect } from 'preact/hooks'
import { FileText, UploadCloud, AlertCircle, BarChart3, Activity, Download } from 'lucide-preact'
import type { LogStats } from './worker'

export function App() {
  const [isProcessing, setIsProcessing] = useState(false)
  const [stats, setStats] = useState<LogStats | null>(null)
  const [error, setError] = useState<string>('')
  const [isDragging, setIsDragging] = useState(false)
  
  const workerRef = useRef<Worker | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    // Initialize Web Worker
    workerRef.current = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' })
    
    workerRef.current.onmessage = (e) => {
      if (e.data.error) {
        setError(e.data.error)
        setIsProcessing(false)
        return
      }
      
      setStats(e.data.stats)
      
      if (e.data.type === 'done') {
        setIsProcessing(false)
      }
    }

    return () => {
      workerRef.current?.terminate()
    }
  }, [])

  const processFile = (file: File) => {
    if (!file) return
    setError('')
    setIsProcessing(true)
    setStats(null)
    workerRef.current?.postMessage({ file })
  }

  const handleFileChange = (e: Event) => {
    const target = e.target as HTMLInputElement
    if (target.files && target.files.length > 0) {
      processFile(target.files[0])
    }
  }

  const handleDrop = (e: DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    if (e.dataTransfer?.files && e.dataTransfer.files.length > 0) {
      processFile(e.dataTransfer.files[0])
    }
  }

  const handleDragOver = (e: DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (e: DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }

  const loadSampleLog = async () => {
    try {
      setError('')
      setIsProcessing(true)
      const res = await fetch('/sample-access.log')
      if (!res.ok) throw new Error('Failed to load sample log')
      const blob = await res.blob()
      const file = new File([blob], 'sample-access.log', { type: 'text/plain' })
      processFile(file)
    } catch (err: any) {
      setError(err.message)
      setIsProcessing(false)
    }
  }

  const renderTopItems = (record: Record<string, number>, title: string) => {
    const sorted = Object.entries(record).sort((a, b) => b[1] - a[1]).slice(0, 5)
    return (
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
        <h3 className="text-gray-400 text-sm font-medium uppercase mb-4 tracking-wider">{title}</h3>
        <div className="space-y-3">
          {sorted.length === 0 ? (
            <p className="text-gray-500 text-sm">No data</p>
          ) : (
            sorted.map(([key, value]) => (
              <div key={key} className="flex items-center justify-between">
                <span className="text-gray-300 font-mono text-sm truncate pr-4" title={key}>{key}</span>
                <span className="text-emerald-400 font-bold bg-emerald-400/10 px-2 py-1 rounded text-xs">{value.toLocaleString()}</span>
              </div>
            ))
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto p-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-4">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3 text-white">
            <Activity className="text-emerald-500" size={32} />
            Preact Log Analyzer
          </h1>
          <p className="text-gray-400 mt-2">Client-side access.log parser powered by Web Workers</p>
        </div>
        <button
          onClick={loadSampleLog}
          disabled={isProcessing}
          className="flex items-center gap-2 bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-400 border border-emerald-500/20 px-4 py-2 rounded-lg transition-colors text-sm font-medium disabled:opacity-50"
        >
          <Download size={16} />
          Load Sample Log
        </button>
      </header>

      {error && (
        <div className="bg-red-500/10 border border-red-500/50 text-red-400 p-4 rounded-xl flex items-center gap-3 mb-6">
          <AlertCircle size={20} />
          <p>{error}</p>
        </div>
      )}

      {!stats && !isProcessing && (
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-2xl p-16 text-center cursor-pointer transition-colors ${
            isDragging ? 'border-emerald-500 bg-emerald-500/5' : 'border-gray-800 hover:border-gray-700 bg-gray-900/50'
          }`}
        >
          <UploadCloud size={48} className="mx-auto text-gray-500 mb-4" />
          <h3 className="text-xl font-medium text-white mb-2">Upload access.log file</h3>
          <p className="text-gray-500">Drag and drop or click to browse</p>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".log,.txt"
            className="hidden"
          />
        </div>
      )}

      {isProcessing && stats && (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8 text-center mb-8">
          <BarChart3 size={40} className="mx-auto text-emerald-500 animate-bounce mb-4" />
          <h3 className="text-xl font-medium text-white mb-4">Parsing Log File...</h3>
          <div className="w-full bg-gray-800 rounded-full h-3 mb-2 overflow-hidden">
            <div
              className="bg-emerald-500 h-3 rounded-full transition-all duration-300"
              style={{ width: `${stats.progress}%` }}
            ></div>
          </div>
          <p className="text-gray-400 font-mono text-sm">{stats.totalLines.toLocaleString()} lines processed</p>
        </div>
      )}

      {stats && !isProcessing && (
        <div className="space-y-6 animate-in fade-in duration-500">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 flex items-center gap-4">
              <div className="bg-emerald-500/10 p-4 rounded-full text-emerald-500">
                <FileText size={24} />
              </div>
              <div>
                <p className="text-gray-400 text-sm">Total Requests</p>
                <p className="text-2xl font-bold text-white">{stats.totalLines.toLocaleString()}</p>
              </div>
            </div>
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 flex items-center gap-4">
              <div className="bg-amber-500/10 p-4 rounded-full text-amber-500">
                <Activity size={24} />
              </div>
              <div>
                <p className="text-gray-400 text-sm">Unique IPs</p>
                <p className="text-2xl font-bold text-white">{Object.keys(stats.topIPs).length.toLocaleString()}</p>
              </div>
            </div>
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 flex items-center gap-4">
              <div className="bg-red-500/10 p-4 rounded-full text-red-500">
                <AlertCircle size={24} />
              </div>
              <div>
                <p className="text-gray-400 text-sm">404 Errors</p>
                <p className="text-2xl font-bold text-white">{stats.errors404.toLocaleString()}</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {renderTopItems(stats.topIPs, 'Top IP Addresses')}
            {renderTopItems(stats.statusCodes, 'HTTP Status Codes')}
            {renderTopItems(stats.methods, 'HTTP Methods')}
          </div>

          <div className="text-center mt-8">
             <button
                onClick={() => setStats(null)}
                className="text-gray-400 hover:text-white underline text-sm transition-colors"
              >
                Analyze another file
              </button>
          </div>
        </div>
      )}
    </div>
  )
}
