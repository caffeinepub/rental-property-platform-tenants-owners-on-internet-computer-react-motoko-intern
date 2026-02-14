# Frontend Pages and Components

## Pages

### Public Pages

#### PropertyListingPage (`/`)
- **Purpose**: Main landing page showing all available properties
- **Features**:
  - Hero section with branding
  - Search and filter controls
  - Property grid with cards
  - Empty state when no results
- **Access**: Public (all users)

#### PropertyDetailPage (`/property/:propertyId`)
- **Purpose**: Detailed view of a single property
- **Features**:
  - Image gallery with navigation
  - Full property information
  - Rental request panel (tenants only)
  - Save button (tenants only)
- **Access**: Public (all users)

### Tenant Pages

#### TenantDashboardPage (`/tenant/dashboard`)
- **Purpose**: Tenant's personal dashboard
- **Features**:
  - Stats cards (saved properties, requests)
  - Tabs: Saved Properties, My Requests, Profile
  - Profile editor
- **Access**: Authenticated tenants only

### Owner Pages

#### OwnerDashboardPage (`/owner/dashboard`)
- **Purpose**: Owner's management dashboard
- **Features**:
  - Stats cards (total properties, total requests)
  - Rental requests table with accept/reject actions
  - Quick links to property management
- **Access**: Authenticated owners only

#### OwnerPropertiesPage (`/owner/properties`)
- **Purpose**: Manage property listings
- **Features**:
  - List of owner's properties
  - Create new property
  - Edit existing properties
  - Delete properties with confirmation
- **Access**: Authenticated owners only

## Key Components

### Authentication

#### ProfileSetupModal
- Forces first-time users to select role and complete profile
- Blocks app access until profile is complete
- Fields: role (tenant/owner), name, phone, email (optional)

#### LoginMenu
- Dropdown menu with login/logout
- Shows user avatar and name when authenticated
- Quick access to dashboard

#### RoleGuard
- Wrapper component that enforces role-based access
- Shows loading state while checking permissions
- Displays AccessDeniedState for unauthorized users

### Layout

#### AppLayout
- Main layout wrapper with navbar and footer
- Consistent spacing and structure

#### Navbar
- Sticky header with logo and navigation
- Role-aware links (shows relevant pages based on user role)
- Login/profile menu

#### Footer
- Site links and information
- Attribution with UTM tracking

### Properties

#### PropertyCard
- Reusable card component for property listings
- Shows image, title, location, price
- Save button for tenants
- View details action

#### PropertyForm
- Create/edit property form
- Validation for all fields
- Image picker for multiple images
- Handles both create and update modes

#### PropertySearchFilters
- Filter controls: city, pincode, price range, property type
- Sort options: price (asc/desc), title
- Clear filters button

#### ImageGallery
- Multi-image viewer with navigation
- Thumbnail grid
- Fallback for missing images

#### ImagePicker
- Add/remove image URLs
- Preview thumbnails
- Validation for URLs

### Requests

#### RequestActionPanel
- Send rental request button (tenants)
- Shows existing request status
- Disabled for owners and unauthenticated users

#### OwnerRequestsTable
- Table of rental requests per property
- Property selector dropdown
- Accept/reject actions
- Status badges

### Wishlist

#### SaveButton
- Heart icon toggle for saving properties
- Optimistic UI updates
- Toast notifications
- Tenant-only visibility

### Profile

#### ProfileEditor
- Edit user profile (name, phone, email)
- Validation
- Success/error feedback

### States

#### LoadingState
- Consistent loading spinner with message
- Used across all pages

#### EmptyState
- Friendly empty state with illustration
- Optional action button
- Used for no results, no data scenarios

#### ErrorState
- Error display with retry option
- Normalizes backend errors
- User-friendly messages

#### AccessDeniedState
- Shown when user lacks permissions
- Clear message and return home button

## Component Hierarchy

