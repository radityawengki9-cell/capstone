function Footer() {
  return (
    <footer className="mt-20 border-t pt-10 pb-6">
      <div className="grid md:grid-cols-3 gap-8">
        
        <div>
          <h3 className="text-xl font-bold">
            Ponexa
          </h3>

          <p className="mt-2 text-gray-600">
            Temukan smartphone terbaik
            sesuai kebutuhanmu.
          </p>
        </div>

        <div>
          <h3 className="font-bold">
            Menu
          </h3>

          <ul className="mt-2 space-y-2">
            <li>Home</li>
            <li>Catalog</li>
            <li>Compare</li>
          </ul>
        </div>

        <div>
          <h3 className="font-bold">
            Kontak
          </h3>

          <p className="mt-2">
            support@ponexa.com
          </p>
        </div>

      </div>

      <p className="text-center mt-10 text-gray-500">
        © 2026 Ponexa. All rights reserved.
      </p>
    </footer>
    
  );
}

export default Footer;