# Image Compressor - Professional File Compression Tool

A beautiful, modern React-based image compressor with theme switching support. Compress images, PDFs, and documents directly in your browser.

## Features

- 🎨 **Beautiful UI Design** - Modern, responsive design with smooth animations
- 🌓 **Theme Switching** - Switch between light and dark themes
- 📁 **Multiple File Support** - Supports JPG, JPEG, PNG, GIF, PDF, DOCX, and more
- ⚙️ **Customizable Compression** - Adjust quality, size, width, and height
- 📊 **Real-time Preview** - See your images before and after compression
- 💾 **Easy Download** - Download compressed files with one click
- 📱 **Responsive Design** - Works perfectly on desktop, tablet, and mobile

## Technologies Used

- React 18
- Vite
- Tailwind CSS
- Bootstrap 5
- browser-image-compression
- file-saver
- react-icons

## Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Build for production:
```bash
npm run build
```

## Usage

1. Click the upload area or drag and drop a file
2. Adjust compression settings:
   - Quality slider (10% - 100%)
   - Max size (0.1 MB - 5 MB)
   - Max width (200px - 3840px)
   - Max height (200px - 3840px)
3. Click "Compress File" to start compression
4. Preview the compressed file
5. Download the compressed file

## Supported File Types

- **Images**: JPG, JPEG, PNG, GIF, WEBP, BMP
- **Documents**: PDF, DOCX, DOC
- **Others**: Most common file types

## Browser Compatibility

- Chrome (recommended)
- Firefox
- Safari
- Edge

## Deployment

### Deploy to Vercel

This project is configured for easy deployment to Vercel:

1. Push your code to GitHub
2. Import your repository to Vercel
3. Vercel will automatically detect the Vite framework
4. Click "Deploy" and your app will be live!

The `vercel.json` file is already configured with the necessary settings:
- Build command: `npm run build`
- Output directory: `dist`
- Framework: Vite
- Rewrites configured for SPA routing

### Deploy to Other Platforms

The app can also be deployed to:
- **Netlify**: Use the same build settings
- **GitHub Pages**: Build the project and deploy the `dist` folder
- **AWS S3**: Upload the `dist` folder to an S3 bucket with static website hosting

## File Type Support

### Fully Supported (with compression)
- **Images**: JPG, JPEG, PNG, GIF, WEBP, BMP, SVG, ICO, TIFF, TIF

### Supported (upload/download only)
- **Documents**: PDF, DOCX, DOC, XLSX, XLS, PPTX, PPT
- **Text Files**: TXT, CSV, MD, JSON, XML, HTML, CSS, JS, TS
- **Media**: MP4, AVI, MOV, WMV, FLV, WEBM (video), MP3, WAV, OGG, FLAC, AAC (audio)
- **Archives**: ZIP, RAR
- **Others**: Any file type can be uploaded and downloaded

> **Note**: Full compression is available for images. Other file types are supported for upload and download. For production use with non-image files, consider implementing backend compression services.

## Browser Compatibility

- Chrome (recommended)
- Firefox
- Safari
- Edge
- Opera

## License

MIT License

## Author

Built with ❤️ using React and modern web technologies
