import img from "../../assets/heroImg.png";
import { Link } from "react-router-dom";
import Button from "../../components/Button";

export default function Hero() {
  return (
    <section className="bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="min-h-[60vh] md:min-h-[calc(100vh-4rem)] flex flex-col-reverse md:flex-row items-center justify-center gap-10 md:gap-16 py-10 md:py-0">
          {/* Left / Text */}
          <div className="w-full max-w-2xl text-center md:text-left">
            <h1 className="font-semibold leading-tight text-3xl sm:text-4xl md:text-5xl text-gray-900">
              Excel’i dakikalar içinde Gantt tablolarına dönüştürün
            </h1>

            <ul className="mt-6 space-y-2 text-sm sm:text-base text-gray-700 list-none">
              <li className="flex items-start gap-2">
                <span className="sr-only">Özellik</span>
                <div>
                  <span className="font-medium text-gray-900">
                    XLSX/CSV yükle → anında Gantt:
                  </span>{" "}
                  Görev adı, başlangıç/bitiş tarihi, süre ve kaynak sütunlarını
                  otomatik eşleştirir.
                </div>
              </li>
              <li className="flex items-start gap-2">
                <span className="sr-only">Özellik</span>
                <div>
                  <span className="font-medium text-gray-900">
                    Bağımlılık ve ilerleme desteği:
                  </span>{" "}
                  Öncelik/bağımlılık ilişkilerini işle, % ilerlemeyi göster,
                  kritik yolu vurgula.
                </div>
              </li>
              <li className="flex items-start gap-2">
                <span className="sr-only">Özellik</span>
                <div>
                  <span className="font-medium text-gray-900">
                    Tek tıkla paylaş & dışa aktar:
                  </span>{" "}
                  PNG/CSV dışa aktar, link ile paylaş, şablonları projeler
                  arasında tekrar kullan.
                </div>
              </li>
            </ul>

            {/* CTAs */}
          </div>

          {/* Right / Image */}
          <div className="w-full max-w-md md:max-w-lg">
            <img
              src={img}
              alt="Excel automation preview"
              className="w-full h-auto select-none"
              draggable="false"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
