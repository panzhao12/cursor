# Machinery Management System

A comprehensive Vue.js enterprise management system designed for machinery production companies. This application provides tools for user management, company administration, and asset management with AWS backend integration.

## 🏭 Overview

This system is built specifically for machinery production companies and includes three main modules:

1. **User (Employee) Role Management** - Manage employees, roles, and permissions
2. **Company Management** - Handle company information, departments, and settings  
3. **Asset Management** - Track machinery, equipment, maintenance schedules, and lifecycle

## 🚀 Features

### Authentication & Authorization
- Secure JWT-based authentication
- Role-based access control (RBAC)
- Permission-based UI rendering
- Session management with auto-refresh

### User Management
- Employee directory and profiles
- Role and permission management
- Department assignments
- User activity tracking

### Company Management
- Company profile and settings
- Department structure management
- Multi-company support
- Organizational hierarchy

### Asset Management
- Comprehensive asset registry
- Maintenance scheduling and tracking
- Asset lifecycle management
- Categories and specifications
- Document and image attachments
- Location tracking

### Modern UI/UX
- Responsive design for all devices
- Dark/light theme support
- Intuitive navigation with sidebar
- Interactive dashboard with analytics
- Modern component library

### AWS Integration
- S3 for file storage
- Cognito for authentication (optional)
- Lambda for serverless functions
- CloudWatch for monitoring

## 🛠️ Technology Stack

### Frontend
- **Vue.js 3** - Progressive JavaScript framework
- **TypeScript** - Type safety and better development experience
- **Vite** - Fast build tool and development server
- **Vue Router** - Client-side routing
- **Pinia** - State management
- **Tailwind CSS** - Utility-first CSS framework
- **Headless UI** - Unstyled, accessible UI components
- **Heroicons** - Beautiful hand-crafted SVG icons

### Backend Integration
- **Axios** - HTTP client for API communication
- **AWS SDK** - AWS services integration
- **Date-fns** - Modern date utility library

### Development Tools
- **ESLint** - Code linting
- **Prettier** - Code formatting
- **TypeScript** - Static type checking

## 📦 Installation

### Prerequisites
- Node.js 18+ 
- npm or yarn
- AWS account (for production deployment)

### Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd machinery-management-system
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment configuration**
   ```bash
   cp .env.example .env
   ```
   
   Update the `.env` file with your configuration:
   ```env
   VITE_API_BASE_URL=http://localhost:3000/api
   VITE_AWS_REGION=us-east-1
   VITE_AWS_ACCESS_KEY_ID=your_access_key
   VITE_AWS_SECRET_ACCESS_KEY=your_secret_key
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```

5. **Access the application**
   - Open http://localhost:5173
   - Use demo credentials:
     - Email: `admin@machinery.com`
     - Password: `admin123`

## 🏗️ Project Structure

```
src/
├── components/          # Reusable Vue components
│   ├── common/         # Common UI components
│   ├── auth/           # Authentication components
│   ├── users/          # User management components
│   ├── company/        # Company management components
│   └── assets/         # Asset management components
├── views/              # Page components
│   ├── auth/           # Authentication pages
│   ├── users/          # User management pages
│   ├── company/        # Company management pages
│   └── assets/         # Asset management pages
├── stores/             # Pinia stores for state management
├── services/           # API services and business logic
├── types/              # TypeScript type definitions
├── utils/              # Utility functions
├── composables/        # Vue composables
├── router/             # Vue Router configuration
└── assets/             # Static assets
```

## 🔧 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run type-check` - Run TypeScript type checking
- `npm run lint` - Run ESLint
- `npm run format` - Format code with Prettier

## 🎯 Core Modules

### 1. Dashboard
- Key performance indicators (KPIs)
- Asset status overview
- Maintenance schedules
- Recent activities
- Quick actions

### 2. User Management
- Employee directory
- Role-based permissions
- Department assignments
- User profiles and settings

### 3. Company Management
- Company profile
- Department structure
- Settings and preferences
- Multi-location support

### 4. Asset Management
- Asset registry and tracking
- Maintenance scheduling
- Lifecycle management
- Categories and specifications
- Document management

### 5. Analytics & Reporting
- Asset utilization reports
- Maintenance analytics
- Cost tracking
- Performance metrics

## 🔐 Authentication

The system uses JWT-based authentication with the following features:

- Secure login/logout
- Token refresh mechanism
- Role-based access control
- Session persistence
- Password recovery

### Demo Credentials
- **Email:** admin@machinery.com
- **Password:** admin123

## 🚀 Deployment

### Development
```bash
npm run dev
```

### Production Build
```bash
npm run build
npm run preview
```

### AWS Deployment
1. Build the application: `npm run build`
2. Upload `dist/` folder to S3 bucket
3. Configure CloudFront for CDN
4. Set up API Gateway for backend
5. Configure domain and SSL certificate

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:

1. Check the [documentation](docs/)
2. Search existing [issues](issues)
3. Create a new issue if needed
4. Contact the development team

## 🔮 Roadmap

- [ ] Mobile app (React Native)
- [ ] Advanced analytics dashboard
- [ ] IoT device integration
- [ ] Machine learning predictions
- [ ] Real-time notifications
- [ ] Barcode/QR code scanning
- [ ] Offline mode support
- [ ] Multi-language support

---

**Built with ❤️ for machinery production companies**
