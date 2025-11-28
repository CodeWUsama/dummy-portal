"use client";

import React from 'react';

export default function Home() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600">
      <div className="text-center">
        <div className="mb-8">
          <div className="inline-block animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-white"></div>
        </div>
        <h1 className="text-4xl font-bold text-white mb-4">
          Support Engineer Management Portal
        </h1>
        <p className="text-xl text-white/90">
          Building your comprehensive management system...
        </p>
      </div>
    </div>
  );
}
