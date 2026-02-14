# Smart Bookmark App

A simple real-time bookmark manager built using **Next.js (App Router)**, **Supabase (Auth + Database + Realtime)** and **Tailwind CSS**.

---

## 🚀 Features

- **Google OAuth Login (No email/password)**
- Add bookmarks (Title + URL)
- Delete your own bookmarks
- Bookmarks are private to each user
- Real-time sync between multiple tabs
- Deployed on Vercel

---

## 🛠 Tech Stack

- **Next.js (App Router)**
- **Supabase** (Authentication, PostgreSQL, Realtime)
- **Tailwind CSS**
- **TypeScript**

---

## 🔐 Authentication

Users can log in only using **Google OAuth**.  
No email/password authentication is implemented.

Supabase handles session management and token refresh automatically.

---

## 🔄 Real-Time Sync

The app uses **Supabase Realtime channels** to listen to database changes.

Example:

- Open Tab A and Tab B
- Add a bookmark in Tab A
- It instantly appears in Tab B without refreshing

This was implemented using:

- `supabase.channel()`
- `postgres_changes` listener
- `onAuthStateChange()` for session sync

---

## 🔒 Privacy

Bookmarks are filtered by `user_id`, so each user only sees their own bookmarks.

Row Level Security (RLS) is enabled in Supabase to ensure users cannot access other users’ data.

---

## 🧠 Problems I Faced

### 1️⃣ Google OAuth “Failed to fetch” Error

While setting up Google login, I was repeatedly getting a **"Failed to fetch"** error.

After debugging, I found:

- It was caused due to cached session issues
- The browser was storing an invalid auth state

### How I Fixed It:

- Cleared browser cache
- Tried login in Incognito mode
- Rechecked Supabase redirect URLs

After that, Google OAuth worked properly.

This helped me understand how OAuth redirect URLs and browser cache affect authentication.

---

### 2️⃣ Multi-Tab Real-Time Sync Issue

Initially, real-time updates were not syncing properly between two tabs.

The issue was:

- Auth state was not updating correctly across tabs

### Solution:

- Used `supabase.auth.onAuthStateChange()`
- Ensured realtime channel cleanup on unmount
- Properly re-fetched bookmarks when user changes

After implementing this, both tabs stayed fully synced.

---

## 🌍 Live Demo

**Vercel URL:**  
👉 (https://smart-bookmark-app-ten-olive.vercel.app/)

---

## 📂 GitHub Repository

👉(https://github.com/HimanshuVerma5/smart-bookmark-app)

---

## ⏳ Time Taken

Approximately **1–2 days**, including debugging OAuth and real-time sync issues.
