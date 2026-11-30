/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    appDir: true,
  },
   images: {
  domains: [
     'img-s-msn-com.akamaized.net',
      'firebasestorage.googleapis.com',
      'cdnblog.webkul.com',
      'res.cloudinary.com',
      'www.simoneskids.org', 
  ],
},
}

module.exports = nextConfig

