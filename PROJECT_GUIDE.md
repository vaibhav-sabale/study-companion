# Study Companion - AI-Powered Flashcard Generator

An interactive web application that transforms study notes and PDFs into engaging flashcards using AI. Built with **Angular 21** and **Firebase**, featuring real-time sync, offline support, and beautiful animations.

## 🌟 Features

### ✅ Completed Features

- **Authentication & Dashboard**
  - Email/Password authentication with Firebase
  - Secure user profiles
  - Personal deck management
  - Responsive dashboard UI

- **AI-Powered Flashcard Generation**
  - Transform study notes into flashcards using **Gemini AI**
  - PDF upload support (with progress tracking)
  - Batch processing via Cloud Functions
  - Real-time status updates

- **Interactive Study Sessions**
  - Beautiful 3D flip animations
  - Card mastery tracking (0-5 levels)
  - Smart spaced repetition (cards sorted by mastery)
  - Session statistics (accuracy tracking)
  - Progress indicators

- **Progressive Web App (PWA)**
  - Offline support with Firestore persistence
  - Install as native app
  - Offline banner notification
  - Cached assets for instant loading

- **Advanced Angular Patterns**
  - Lazy-loaded routes
  - RxJS operators (switchMap, combineLatest, tap)
  - Reactive Forms
  - Smart/Dumb component architecture
  - Standalone components

## 🏗️ Project Structure

```
study-companion/
├── src/
│   ├── app/
│   │   ├── core/
│   │   │   ├── auth/
│   │   │   │   └── auth.guard.ts
│   │   │   └── services/
│   │   │       ├── deck.service.ts      (Firestore CRUD + Storage)
│   │   │       ├── user.service.ts      (Auth profile streaming)
│   │   │       └── offline.service.ts   (Online/offline state)
│   │   ├── features/
│   │   │   ├── auth/                    (Login/Register)
│   │   │   ├── dashboard/               (Deck listing)
│   │   │   ├── decks/                   (Create, view, upload)
│   │   │   └── study/                   (Study sessions, flashcards)
│   │   ├── shared/
│   │   │   └── offline-banner.component.ts
│   │   ├── app.config.ts                (DI configuration)
│   │   ├── app.routes.ts                (Routing)
│   │   └── app.ts                       (Root component)
│   ├── environments/
│   │   ├── environment.ts               (Dev config)
│   │   └── environment.prod.ts          (Prod config)
│   └── index.html                       (PWA manifest link)
├── functions/                           (Firebase Cloud Functions)
│   └── src/
│       └── index.ts                     (Gemini AI integration)
├── public/
│   └── manifest.json                    (PWA manifest)
└── firebase.json                        (Firebase config)
```

## 🚀 Tech Stack

### Frontend
- **Angular 21** (Standalone components)
- **Angular Animations** (3D flip effects)
- **Angular Material** (Optional UI components)
- **RxJS** (Reactive data streams)
- **TypeScript**

### Backend & Services
- **Firebase Authentication** (Email/Password)
- **Firestore** (Real-time database with offline persistence)
- **Firebase Storage** (PDF uploads)
- **Firebase Cloud Functions** (Node.js/TypeScript)
- **Firebase Hosting** (Deployment)

### AI
- **Google Gemini 1.5 Pro** (Flashcard generation)

### PWA
- **Service Workers** (Caching & offline)
- **Web App Manifest** (Installable app)

## 📊 Data Model

### Firestore Collections

```
users/{userId}
├── displayName: string
├── email: string
├── createdAt: Timestamp

decks/{deckId}
├── ownerId: string
├── title: string
├── sourceType: 'text' | 'pdf'
├── status: 'pending' | 'processing' | 'ready' | 'error'
├── createdAt: Timestamp
├── updatedAt: Timestamp
├── rawText?: string
├── pdfPath?: string
└── errorMessage?: string

decks/{deckId}/cards/{cardId}
├── question: string
├── answer: string
├── explanation?: string
├── masteryLevel: 0-5
└── lastReviewedAt?: Timestamp
```

## 🔄 Data Flow

### Creating a Deck from Text

```
User Input → DeckService.createDeckFromText()
↓
Create Deck document (status: 'pending')
↓
Cloud Function: generateDeckFromText()
- Calls Gemini API
- Parses JSON response
- Writes flashcards to Firestore/cards
- Updates deck status: 'ready'
↓
Firestore listeners trigger UI update
↓
Dashboard shows deck with status 'ready'
```

### Study Session Flow

```
User click deck → Navigate to /decks/{deckId}
↓
DeckDetailsComponent loads deck + cards
↓
User clicks "Start Studying" → Navigate to /study/{deckId}
↓
StudySessionComponent streams cards
↓
User answers questions → masteryLevel updates
↓
Session complete → Show statistics
```

## 🎯 Key Learning Areas

### Angular
- **Lazy Loading**: Routes split by feature for faster initial load
- **Observables**: Streams for real-time Firestore updates
- **Animations**: @angular/animations with 3D transforms
- **Reactive Forms**: Dynamic form validation
- **Dependency Injection**: Singleton services across the app

### Firebase
- **Firestore Real-time Listeners**: Live deck status updates
- **Firebase Storage**: Resumable uploads with progress tracking
- **Cloud Functions**: Server-side AI processing
- **Offline Persistence**: IndexedDB caching
- **Auth Guards**: Protecting routes with user auth state

### RxJS
- `switchMap`: Map user ID → fetch profile
- `combineLatest`: Sync deck + cards data
- `tap`: Side effects (logging, navigation)
- `debounceTime`: Offline status detection
- `map`: Transform data shapes

## 📱 Offline Support

The app works offline using:

1. **Firestore Offline Persistence**
   - Previously fetched decks and cards cached locally
   - Writes queued until connection returns

2. **Service Worker Caching**
   - App shell cached for instant loading
   - Static assets (JS, CSS) cached

3. **Offline Banner**
   - User-friendly notification
   - Orange banner shows when offline
   - "Cached data" message

## 🚦 Getting Started

### Prerequisites
- Node.js 18+
- Firebase project created
- Gemini API key

### Installation

```bash
# Clone and setup
npm install

# Set environment variables
echo "VITE_FIREBASE_CONFIG={...}" > .env

# Install Firebase tools
npm install -g firebase-tools
firebase login
```

### Local Development

```bash
# Start dev server
npm start

# In another terminal, deploy functions
cd functions
npm install
firebase deploy --only functions
```

### Deployment

```bash
# Build for production
npm run build

# Deploy to Firebase Hosting + Functions
firebase deploy
```

## 📋 API Reference

### DeckService

```typescript
// Create from text
createDeckFromText(title: string, text: string): Promise<string>

// Create from PDF
createDeckFromPDF(
  title: string,
  file: File,
  onProgress: (progress: number) => void
): Promise<string>

// Stream current user's decks
decksForCurrentUser$(): Observable<Deck[]>

// Stream single deck
deck$(deckId: string): Observable<Deck>

// Stream deck's cards (sorted by mastery)
cards$(deckId: string): Observable<Card[]>

// Update card mastery level
updateCardMastery(
  deckId: string,
  cardId: string,
  masteryLevel: number
): Promise<void>
```

### Cloud Function

```typescript
// Generate flashcards (callable)
generateDeckFromText({
  deckId: string,
  rawText: string,
  title?: string
})
// Returns: { count: number }
```

## 🎨 UI Components

### Study Session
- **StudySessionComponent** (Smart)
  - Manages session state
  - Calls DeckService for real-time data
  - Updates mastery levels

- **FlashcardComponent** (Dumb)
  - Displays card content
  - Handles flip animation
  - Emits user responses

### Dashboard
- **DashboardComponent**
  - Grid layout of deck cards
  - Status indicators
  - Quick links to study

- **DeckDetailsComponent**
  - Full deck preview
  - Card list with mastery stars
  - Start study button

### Deck Creation
- **NewDeckComponent**
  - Tab selector (Text/PDF)
  - Form validation
  - Upload progress bar

## 🔐 Security

- ✅ Firestore Security Rules (per user)
- ✅ Cloud Functions authenticated (verify `context.auth`)
- ✅ Sensitive configs in environment files
- ✅ Gemini API key in Cloud Functions config

## 📈 Performance

- **Code Splitting**: Lazy routes reduce bundle size
- **Change Detection**: OnPush strategy on dumb components
- **Caching**: Firestore offline persistence
- **Compression**: Service worker gzip support

## 🐛 Known Limitations

- PDF processing limited to text extraction (no image/table support)
- Gemini API rate limits apply
- Offline writes sync when connection returns
- PWA install requires HTTPS

## 🚀 Future Enhancements

- [ ] PDF with image support
- [ ] Spaced repetition algorithm
- [ ] Quiz mode
- [ ] Collaborative decks
- [ ] Mobile app (React Native)
- [ ] Voice input for flashcards
- [ ] Export to Anki

## 📄 License

MIT

## 💬 Support

For issues or questions, check the [Firebase docs](https://firebase.google.com/docs) or [Angular docs](https://angular.io/docs).

---

**Built with ❤️ using Angular + Firebase + AI**
