'use client';

export default function AdminFooter() {
  return (
    <footer
      className="border-t mt-12"
      style={{ backgroundColor: '#0B0F14', borderColor: '#3A4A5E' }}
    >
      <div className="mx-auto max-w-[1280px] px-4 py-6 md:px-6 lg:px-8">
        <div className="text-center text-xs" style={{ color: '#8A97A6' }}>
          <p>&copy; {new Date().getFullYear()} Football Predictions. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
