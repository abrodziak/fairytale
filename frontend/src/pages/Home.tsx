import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Sparkles, Image, FileText } from 'lucide-react';

const Home: React.FC = () => {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary-50 via-secondary-50 to-purple-50 py-20">
        <div className="container-custom">
          <div className="text-center max-w-4xl mx-auto">
            <h1 className="text-5xl md:text-6xl font-display font-bold text-gray-900 mb-6 animate-fade-in">
              Stwórz Magiczną Bajkę dla Swojego Dziecka
            </h1>
            <p className="text-xl text-gray-600 mb-8 animate-slide-up">
              Spersonalizowane bajki z AI-generowanymi ilustracjami, gotowe do druku.
              Twoje dziecko jako główny bohater!
            </p>
            <div className="flex gap-4 justify-center animate-slide-up">
              <Link to="/register" className="btn btn-primary text-lg px-8 py-3">
                Rozpocznij Teraz
              </Link>
              <Link to="/login" className="btn btn-outline text-lg px-8 py-3">
                Zaloguj się
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="container-custom">
          <h2 className="text-4xl font-display font-bold text-center mb-12">
            Jak to działa?
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <FeatureCard
              icon={<BookOpen className="w-12 h-12 text-primary-600" />}
              title="1. Podaj Dane"
              description="Wprowadź imię, wiek i zainteresowania dziecka. Dodaj 2-5 zdjęć."
            />
            <FeatureCard
              icon={<Sparkles className="w-12 h-12 text-secondary-600" />}
              title="2. AI Generuje Treść"
              description="Nasza AI tworzy unikalną bajkę dostosowaną do wieku dziecka."
            />
            <FeatureCard
              icon={<Image className="w-12 h-12 text-purple-600" />}
              title="3. Ilustracje"
              description="Generujemy piękne ilustracje z wizerunkiem Twojego dziecka."
            />
            <FeatureCard
              icon={<FileText className="w-12 h-12 text-pink-600" />}
              title="4. Pobierz PDF"
              description="Otrzymaj profesjonalny PDF gotowy do druku lub zamów wydruk."
            />
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-20 bg-gray-50">
        <div className="container-custom">
          <h2 className="text-4xl font-display font-bold text-center mb-12">
            Wybierz Pakiet
          </h2>
          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            <PricingCard
              name="Basic"
              price="49"
              features={[
                '1 spersonalizowana bajka',
                'PDF do pobrania',
                'Nielimitowane edycje',
                'Dostęp przez 1 rok'
              ]}
            />
            <PricingCard
              name="Standard"
              price="99"
              features={[
                '1 spersonalizowana bajka',
                'PDF do pobrania',
                '3 wydruki (miękka oprawa)',
                'Dostęp przez 2 lata',
                'Priorytetowa obsługa'
              ]}
              popular
            />
            <PricingCard
              name="Premium"
              price="149"
              features={[
                '1 spersonalizowana bajka',
                'PDF do pobrania',
                '5 wydruków (twarda oprawa)',
                'Dostęp bezterminowy',
                'Priorytetowa obsługa',
                'Pudełko prezentowe'
              ]}
            />
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-primary-600 to-secondary-600 text-white">
        <div className="container-custom text-center">
          <h2 className="text-4xl font-display font-bold mb-6">
            Gotowy na magiczną przygodę?
          </h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto">
            Stwórz niezapomnianą bajkę, która sprawi radość Twojemu dziecku!
          </p>
          <Link to="/register" className="btn bg-white text-primary-600 hover:bg-gray-100 text-lg px-8 py-3">
            Stwórz Bajkę Teraz
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="container-custom text-center">
          <p className="text-gray-400">
            © 2024 Fairytale Generator. Wszystkie prawa zastrzeżone.
          </p>
        </div>
      </footer>
    </div>
  );
};

interface FeatureCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
}

const FeatureCard: React.FC<FeatureCardProps> = ({ icon, title, description }) => {
  return (
    <div className="card text-center">
      <div className="flex justify-center mb-4">{icon}</div>
      <h3 className="text-xl font-semibold mb-2">{title}</h3>
      <p className="text-gray-600">{description}</p>
    </div>
  );
};

interface PricingCardProps {
  name: string;
  price: string;
  features: string[];
  popular?: boolean;
}

const PricingCard: React.FC<PricingCardProps> = ({ name, price, features, popular }) => {
  return (
    <div className={`card relative ${popular ? 'ring-4 ring-primary-600 scale-105' : ''}`}>
      {popular && (
        <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 bg-primary-600 text-white px-4 py-1 rounded-full text-sm font-semibold">
          Najpopularniejszy
        </div>
      )}
      <h3 className="text-2xl font-bold mb-2">{name}</h3>
      <div className="mb-6">
        <span className="text-4xl font-bold">{price}</span>
        <span className="text-gray-600"> PLN</span>
      </div>
      <ul className="space-y-3 mb-6">
        {features.map((feature, index) => (
          <li key={index} className="flex items-start">
            <svg className="w-5 h-5 text-green-500 mr-2 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
            <span className="text-gray-700">{feature}</span>
          </li>
        ))}
      </ul>
      <Link
        to="/register"
        className={`btn w-full ${popular ? 'btn-primary' : 'btn-outline'}`}
      >
        Wybierz
      </Link>
    </div>
  );
};

export default Home;
