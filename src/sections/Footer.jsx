export default function Footer() {
  return (
    <footer className="bg-gray-900 border-t border-gray-800 text-center text-gray-300 py-4">
      <p className="text-sm">
        © {new Date().getFullYear()} Tüm Hakları Saklıdır
      </p>
    </footer>
  );
}
