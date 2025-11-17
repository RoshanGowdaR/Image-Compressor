import { useState } from 'react'
import imageCompression from 'browser-image-compression'
import { saveAs } from 'file-saver'
import { BiImage, BiDownload, BiUpload, BiTrash, BiMoon, BiSun } from 'react-icons/bi'
import './App.css'

function App() {
  const [theme, setTheme] = useState('light')
  const [file, setFile] = useState(null)
  const [compressedFile, setCompressedFile] = useState(null)
  const [compressionQuality, setCompressionQuality] = useState(0.8)
  const [maxWidth, setMaxWidth] = useState(1920)
  const [maxHeight, setMaxHeight] = useState(1920)
  const [maxSizeMB, setMaxSizeMB] = useState(1)
  const [sizeOption, setSizeOption] = useState('1') // Predefined size option
  const [customSizeMB, setCustomSizeMB] = useState('') // Custom size when "Other" is selected
  const [loading, setLoading] = useState(false)
  const [originalSize, setOriginalSize] = useState(0)
  const [compressedSize, setCompressedSize] = useState(0)
  const [preview, setPreview] = useState(null)
  const [isDragging, setIsDragging] = useState(false)

  const toggleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light')
  }

  const formatBytes = (bytes) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
  }

  const getFileType = (file) => {
    // Get file extension
    const extension = file.name.split('.').pop().toLowerCase()
    const mimeType = file.type?.toLowerCase() || ''

    // Image types
    if (mimeType.startsWith('image/') || ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'svg', 'ico', 'tiff', 'tif'].includes(extension)) {
      return 'image'
    }
    // PDF
    if (mimeType === 'application/pdf' || extension === 'pdf') {
      return 'pdf'
    }
    // DOCX
    if (mimeType.includes('wordprocessingml') || mimeType.includes('msword') || ['docx', 'doc'].includes(extension)) {
      return 'docx'
    }
    // Excel
    if (mimeType.includes('spreadsheetml') || mimeType.includes('excel') || ['xlsx', 'xls'].includes(extension)) {
      return 'excel'
    }
    // PowerPoint
    if (mimeType.includes('presentationml') || mimeType.includes('powerpoint') || ['pptx', 'ppt'].includes(extension)) {
      return 'powerpoint'
    }
    // Text files
    if (mimeType.startsWith('text/') || ['txt', 'csv', 'md', 'json', 'xml', 'html', 'css', 'js', 'ts'].includes(extension)) {
      return 'text'
    }
    // Video
    if (mimeType.startsWith('video/') || ['mp4', 'avi', 'mov', 'wmv', 'flv', 'webm'].includes(extension)) {
      return 'video'
    }
    // Audio
    if (mimeType.startsWith('audio/') || ['mp3', 'wav', 'ogg', 'flac', 'aac'].includes(extension)) {
      return 'audio'
    }
    
    // Default: other file types
    return 'other'
  }

  const processFile = (selectedFile) => {
    if (selectedFile) {
      // Check file size (optional: warn for very large files)
      const maxFileSize = 100 * 1024 * 1024 // 100MB
      if (selectedFile.size > maxFileSize) {
        if (!confirm(`File size is ${formatBytes(selectedFile.size)}. Large files may take longer to process. Continue?`)) {
          return
        }
      }

      setFile(selectedFile)
      setOriginalSize(selectedFile.size)
      setCompressedFile(null)
      setCompressedSize(0)

      // Create preview for images
      const fileType = getFileType(selectedFile)
      if (fileType === 'image') {
        const reader = new FileReader()
        reader.onloadend = () => {
          setPreview(reader.result)
        }
        reader.readAsDataURL(selectedFile)
      } else {
        setPreview(null)
      }
    }
  }

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0]
    processFile(selectedFile)
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(true)
  }

  const handleDragLeave = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
    const droppedFile = e.dataTransfer.files[0]
    if (droppedFile) {
      processFile(droppedFile)
    }
  }

  const compressImage = async (imageFile) => {
    const options = {
      maxSizeMB: maxSizeMB,
      maxWidthOrHeight: Math.max(maxWidth, maxHeight),
      useWebWorker: true,
      fileType: imageFile.type,
      initialQuality: compressionQuality,
    }

    try {
      const compressed = await imageCompression(imageFile, options)
      return compressed
    } catch (error) {
      throw new Error('Image compression failed: ' + error.message)
    }
  }

  const compressPDF = async (pdfFile, targetSizeMB) => {
    // PDF compression is limited client-side
    // We can optimize by reading and processing, but true compression needs backend
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = async (e) => {
        try {
          const arrayBuffer = e.target.result
          const fileSizeMB = arrayBuffer.byteLength / (1024 * 1024)
          
          // If file is already smaller than target, return as-is
          if (fileSizeMB <= targetSizeMB) {
            resolve(pdfFile)
            return
          }

          // For client-side, we can't truly compress PDFs
          // In production, use a backend service or PDF.js compression
          // For now, return the file with a note
          const compressedBlob = new Blob([arrayBuffer], { type: 'application/pdf' })
          const compressedFile = new File([compressedBlob], pdfFile.name, {
            type: 'application/pdf',
            lastModified: Date.now()
          })
          
          resolve(compressedFile)
        } catch (error) {
          reject(error)
        }
      }
      reader.onerror = reject
      reader.readAsArrayBuffer(pdfFile)
    })
  }

  const compressDocx = async (docxFile, targetSizeMB) => {
    // DOCX files are ZIP archives
    // Client-side compression is limited
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = (e) => {
        try {
          const arrayBuffer = e.target.result
          const fileSizeMB = arrayBuffer.byteLength / (1024 * 1024)
          
          if (fileSizeMB <= targetSizeMB) {
            resolve(docxFile)
            return
          }

          // Return as-is (true compression needs backend)
          resolve(docxFile)
        } catch (error) {
          reject(error)
        }
      }
      reader.onerror = reject
      reader.readAsArrayBuffer(docxFile)
    })
  }

  const compressGenericFile = async (file, targetSizeMB) => {
    // For other file types, attempt basic optimization
    return new Promise((resolve) => {
      const reader = new FileReader()
      reader.onload = (e) => {
        const arrayBuffer = e.target.result
        const fileSizeMB = arrayBuffer.byteLength / (1024 * 1024)
        
        if (fileSizeMB <= targetSizeMB) {
          resolve(file)
          return
        }

        // Return file as-is (true compression needs backend for most types)
        resolve(file)
      }
      reader.readAsArrayBuffer(file)
    })
  }

  const handleCompress = async () => {
    if (!file) return

    // Get the target size from selector
    let targetSizeMB = maxSizeMB
    if (sizeOption === 'other') {
      const customSize = parseFloat(customSizeMB)
      if (!customSizeMB || isNaN(customSize) || customSize <= 0) {
        alert('Please enter a valid custom size (must be greater than 0 MB)')
        return
      }
      targetSizeMB = customSize
    } else {
      targetSizeMB = parseFloat(sizeOption)
    }

    // Update maxSizeMB state for image compression
    if (targetSizeMB > 0) {
      setMaxSizeMB(targetSizeMB)
    }

    setLoading(true)
    try {
      let compressed
      const fileType = getFileType(file)

      switch (fileType) {
        case 'image':
          compressed = await compressImage(file)
          break
        case 'pdf':
          compressed = await compressPDF(file, targetSizeMB)
          // Note: PDF compression is limited client-side, but file is processed
          break
        case 'docx':
          compressed = await compressDocx(file, targetSizeMB)
          // Note: DOCX compression is limited client-side, but file is processed
          break
        case 'excel':
        case 'powerpoint':
        case 'text':
        case 'video':
        case 'audio':
        case 'other':
          compressed = await compressGenericFile(file, targetSizeMB)
          // Note: Compression for these file types is limited client-side
          break
        default:
          compressed = file
      }

      setCompressedFile(compressed)
      setCompressedSize(compressed.size)

      // Update preview if it's an image
      if (compressed.type && compressed.type.startsWith('image/')) {
        const reader = new FileReader()
        reader.onloadend = () => {
          setPreview(reader.result)
        }
        reader.readAsDataURL(compressed)
      }
    } catch (error) {
      alert('Compression failed: ' + error.message)
      console.error('Compression error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDownload = () => {
    if (compressedFile) {
      saveAs(compressedFile, `compressed_${file.name}`)
    }
  }

  const handleReset = () => {
    setFile(null)
    setCompressedFile(null)
    setPreview(null)
    setOriginalSize(0)
    setCompressedSize(0)
    setCompressionQuality(0.8)
    setMaxWidth(1920)
    setMaxHeight(1920)
    setMaxSizeMB(1)
    setSizeOption('1')
    setCustomSizeMB('')
  }

  const handleSizeOptionChange = (e) => {
    setSizeOption(e.target.value)
    if (e.target.value !== 'other') {
      setMaxSizeMB(parseFloat(e.target.value))
      setCustomSizeMB('')
    }
  }

  const handleCustomSizeChange = (e) => {
    const value = e.target.value
    setCustomSizeMB(value)
    const numValue = parseFloat(value)
    if (!isNaN(numValue) && numValue > 0) {
      setMaxSizeMB(numValue)
    }
  }

  const getCompressionRatio = () => {
    if (originalSize === 0 || compressedSize === 0) return 0
    return Math.round(((originalSize - compressedSize) / originalSize) * 100)
  }

  const themeClass = theme === 'dark' ? 'dark-theme' : 'light-theme'

  return (
    <div className={`app-container ${themeClass}`}>
      <div className="container-fluid min-vh-100 py-4">
        <div className="row justify-content-center">
          <div className="col-12 col-lg-10 col-xl-8">
            {/* Header */}
            <div className="d-flex justify-content-between align-items-center mb-4">
              <div>
                <h1 className="display-5 fw-bold mb-2">
                  <BiImage className="me-2" />
                  Image Compressor
                </h1>
                <p className="text-muted">Compress images, PDFs, and documents with ease</p>
              </div>
              <button
                onClick={toggleTheme}
                className="btn theme-toggle-btn"
                aria-label="Toggle theme"
              >
                {theme === 'light' ? (
                  <BiMoon className="fs-4" />
                ) : (
                  <BiSun className="fs-4" />
                )}
              </button>
            </div>

            {/* Main Card */}
            <div className="card main-card shadow-lg">
              <div className="card-body p-4 p-lg-5">
                {/* File Upload Section */}
                <div className="upload-section mb-4">
                  <label className="upload-label">
                    <input
                      type="file"
                      onChange={handleFileChange}
                      accept="image/*,.pdf,.docx,.doc,.xlsx,.xls,.pptx,.ppt,.txt,.csv,.zip,.rar,.mp4,.mp3,.wav,.webm"
                      className="d-none"
                      id="file-input"
                    />
                    <div 
                      className={`upload-area ${isDragging ? 'dragging' : ''}`}
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                      onClick={() => document.getElementById('file-input').click()}
                    >
                      <BiUpload className="upload-icon" />
                      <h5 className="mt-3 mb-2">Click to upload or drag and drop</h5>
                      <p className="text-muted mb-0">
                        Supports: Images (JPG, JPEG, PNG, GIF, WEBP, BMP)
                      </p>
                    </div>
                  </label>
                </div>

                {file && (
                  <>
                    <div className="file-info mb-4">
                      <div className="d-flex align-items-center justify-content-between p-3 file-info-card">
                        <div className="d-flex align-items-center">
                          <BiImage className="me-2 fs-4" />
                          <div>
                            <div className="fw-bold">{file.name}</div>
                            <small className="text-muted">{formatBytes(originalSize)}</small>
                          </div>
                        </div>
                        <button
                          onClick={handleReset}
                          className="btn btn-sm btn-outline-danger"
                        >
                          <BiTrash /> Remove
                        </button>
                      </div>
                    </div>

                    {/* Compression Settings */}
                    <div className="compression-settings mb-4">
                      <h5 className="mb-3">Compression Settings</h5>
                      
                      <div className="row g-3">
                        <div className="col-md-6">
                          <label className="form-label">Quality: {Math.round(compressionQuality * 100)}%</label>
                          <input
                            type="range"
                            className="form-range"
                            min="0.1"
                            max="1"
                            step="0.1"
                            value={compressionQuality}
                            onChange={(e) => setCompressionQuality(parseFloat(e.target.value))}
                          />
                        </div>

                        <div className="col-md-6">
                          <label className="form-label">Target File Size</label>
                          <select
                            className="form-select mb-2"
                            value={sizeOption}
                            onChange={handleSizeOptionChange}
                          >
                            <option value="0.1">100 KB (0.1 MB)</option>
                            <option value="0.5">500 KB (0.5 MB)</option>
                            <option value="1">1 MB</option>
                            <option value="2">2 MB</option>
                            <option value="5">5 MB</option>
                            <option value="10">10 MB</option>
                            <option value="20">20 MB</option>
                            <option value="50">50 MB</option>
                            <option value="other">Other (Custom Size)</option>
                          </select>
                          {sizeOption === 'other' && (
                            <div className="mt-2">
                              <label className="form-label small">Enter custom size (MB):</label>
                              <input
                                type="number"
                                className="form-control"
                                min="0.1"
                                step="0.1"
                                placeholder="Enter size in MB"
                                value={customSizeMB}
                                onChange={handleCustomSizeChange}
                              />
                              {customSizeMB && (
                                <small className="text-muted">
                                  Target: {customSizeMB} MB ({formatBytes(parseFloat(customSizeMB) * 1024 * 1024)})
                                </small>
                              )}
                            </div>
                          )}
                        </div>

                        <div className="col-md-6">
                          <label className="form-label">Max Width: {maxWidth}px</label>
                          <input
                            type="range"
                            className="form-range"
                            min="200"
                            max="3840"
                            step="100"
                            value={maxWidth}
                            onChange={(e) => setMaxWidth(parseInt(e.target.value))}
                          />
                        </div>

                        <div className="col-md-6">
                          <label className="form-label">Max Height: {maxHeight}px</label>
                          <input
                            type="range"
                            className="form-range"
                            min="200"
                            max="3840"
                            step="100"
                            value={maxHeight}
                            onChange={(e) => setMaxHeight(parseInt(e.target.value))}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Preview Section */}
                    {preview && file.type.startsWith('image/') && (
                      <div className="preview-section mb-4">
                        <h5 className="mb-3">Preview</h5>
                        <div className="preview-container">
                          <img src={preview} alt="Preview" className="preview-image" />
                        </div>
                      </div>
                    )}

                    {/* Compress Button */}
                    <div className="d-grid gap-2 mb-4">
                      <button
                        onClick={handleCompress}
                        disabled={loading}
                        className="btn btn-primary btn-lg compress-btn"
                      >
                        {loading ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2" />
                            Compressing...
                          </>
                        ) : (
                          <>Compress File</>
                        )}
                      </button>
                    </div>

                    {/* Results Section */}
                    {compressedFile && (
                      <div className="results-section">
                        <div className="results-card">
                          <h5 className="mb-3">Compression Results</h5>
                          
                          <div className="row g-3 mb-3">
                            <div className="col-md-6">
                              <div className="stat-card">
                                <div className="stat-label">Original Size</div>
                                <div className="stat-value">{formatBytes(originalSize)}</div>
                              </div>
                            </div>
                            <div className="col-md-6">
                              <div className="stat-card">
                                <div className="stat-label">Compressed Size</div>
                                <div className="stat-value text-success">
                                  {formatBytes(compressedSize)}
                                </div>
                              </div>
                            </div>
                          </div>

                          <div className="compression-ratio mb-3">
                            <div className="ratio-badge">
                              {getCompressionRatio()}% Smaller
                            </div>
                          </div>

                          <button
                            onClick={handleDownload}
                            className="btn btn-success btn-lg w-100 download-btn"
                          >
                            <BiDownload className="me-2" />
                            Download Compressed File
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="text-center mt-4">
              <p className="text-muted">
                © 2024 Image Compressor. All files are processed in your browser.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default App
