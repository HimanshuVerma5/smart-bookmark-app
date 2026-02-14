"use client";

import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import { User } from "@supabase/supabase-js";
import { Bookmark } from "@/types/bookmark";

export default function Home() {
  const [user, setUser] = useState<User | null>(null);
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);

  // GET USER
  useEffect(() => {
    const getUser = async () => {
      const { data } = await supabase.auth.getUser();
      setUser(data.user);
    };

    getUser();

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null);
      }
    );

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  // FETCH BOOKMARKS
  const fetchBookmarks = useCallback(async (currentUser: User) => {
    const { data } = await supabase
      .from("bookmarks")
      .select("*")
      .eq("user_id", currentUser.id)
      .order("created_at", { ascending: false });

    if (data) setBookmarks(data);
  }, []);

  useEffect(() => {
    if (user) fetchBookmarks(user);
  }, [user, fetchBookmarks]);

  // REALTIME
  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel("bookmarks-channel")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "bookmarks",
        },
        () => {
          fetchBookmarks(user);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, fetchBookmarks]);

  // ADD
  const addBookmark = async () => {
    if (!title || !url || !user) return;

    setLoading(true);

    await supabase.from("bookmarks").insert([
      {
        title,
        url,
        user_id: user.id,
      },
    ]);

    setTitle("");
    setUrl("");
    fetchBookmarks(user);
    setLoading(false);
  };

  // DELETE
  const deleteBookmark = async (id: string) => {
    await supabase.from("bookmarks").delete().eq("id", id);
    if (user) fetchBookmarks(user);
  };

  // AUTH
  const loginWithGoogle = async () => {
    await supabase.auth.signInWithOAuth({
      provider: "google",
    });
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setBookmarks([]);
  };

  return (
    <div className="min-h-screen p-10 max-w-xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Smart Bookmark App</h1>

      {!user ? (
        <button
          onClick={loginWithGoogle}
          className="bg-blue-500 text-white px-4 py-2 rounded"
        >
          Login with Google
        </button>
      ) : (
        <>
          <div className="flex justify-between items-center mb-6">
            <p className="text-sm">
              Logged in as: <strong>{user.email}</strong>
            </p>
            <button onClick={logout} className="text-red-500 text-sm">
              Logout
            </button>
          </div>

          <div className="flex flex-col gap-3 mb-6">
            <input
              type="text"
              placeholder="Bookmark title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="border p-2 rounded"
            />
            <input
              type="text"
              placeholder="https://example.com"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="border p-2 rounded"
            />
            <button
              onClick={addBookmark}
              disabled={!title || !url || loading}
              className="bg-green-500 text-white py-2 rounded disabled:opacity-50"
            >
              {loading ? "Adding..." : "Add Bookmark"}
            </button>
          </div>

          <div className="space-y-3">
            {bookmarks.length === 0 && (
              <p className="text-gray-500 text-sm">No bookmarks yet.</p>
            )}

            {bookmarks.map((b) => (
              <div
                key={b.id}
                className="flex justify-between items-center border p-3 rounded"
              >
                <a
                  href={b.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 underline"
                >
                  {b.title}
                </a>

                <button
                  onClick={() => deleteBookmark(b.id)}
                  className="text-red-500 text-sm"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
