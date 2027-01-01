import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Mengembalikan posisi scroll ke paling atas setiap kali berpindah halaman.
 * Tanpa ini, React Router mempertahankan posisi scroll halaman sebelumnya
 * sehingga pengguna bisa "mendarat" di bagian bawah halaman baru.
 *
 * Bila URL menyertakan hash (mis. tautan daftar isi `#bagian-1`), gulir ke
 * elemen terkait alih-alih ke atas.
 */
export default function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView();
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);

  return null;
}
