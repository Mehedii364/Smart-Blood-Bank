/* =========================================================================
   Bangladesh administrative geography — 8 divisions, 64 districts and their
   upazilas (sub-districts). Used by every location <select> in the app.
   Gaibandha (the app's home district) additionally ships its full union list.
   ========================================================================= */

export const DIVISIONS = [
  "Dhaka", "Chattogram", "Rajshahi", "Khulna",
  "Barishal", "Sylhet", "Rangpur", "Mymensingh",
];

/* district -> division map (64 districts) */
export const DISTRICT_DIVISION = {
  // Dhaka
  Dhaka: "Dhaka", Gazipur: "Dhaka", Narayanganj: "Dhaka", Tangail: "Dhaka",
  Kishoreganj: "Dhaka", Manikganj: "Dhaka", Munshiganj: "Dhaka", Narsingdi: "Dhaka",
  Faridpur: "Dhaka", Gopalganj: "Dhaka", Madaripur: "Dhaka", Rajbari: "Dhaka", Shariatpur: "Dhaka",
  // Chattogram
  Chattogram: "Chattogram", "Cox's Bazar": "Chattogram", Bandarban: "Chattogram",
  Rangamati: "Chattogram", Khagrachhari: "Chattogram", Feni: "Chattogram", Noakhali: "Chattogram",
  Lakshmipur: "Chattogram", Cumilla: "Chattogram", Chandpur: "Chattogram", Brahmanbaria: "Chattogram",
  // Rajshahi
  Rajshahi: "Rajshahi", Natore: "Rajshahi", "Naogaon": "Rajshahi", "Chapai Nawabganj": "Rajshahi",
  Pabna: "Rajshahi", Sirajganj: "Rajshahi", Bogura: "Rajshahi", Joypurhat: "Rajshahi",
  // Khulna
  Khulna: "Khulna", Bagerhat: "Khulna", Satkhira: "Khulna", Jashore: "Khulna",
  Jhenaidah: "Khulna", Magura: "Khulna", Narail: "Khulna", Kushtia: "Khulna",
  Chuadanga: "Khulna", Meherpur: "Khulna",
  // Barishal
  Barishal: "Barishal", Bhola: "Barishal", Patuakhali: "Barishal",
  Pirojpur: "Barishal", Barguna: "Barishal", Jhalokati: "Barishal",
  // Sylhet
  Sylhet: "Sylhet", Moulvibazar: "Sylhet", Habiganj: "Sylhet", Sunamganj: "Sylhet",
  // Rangpur
  Rangpur: "Rangpur", Gaibandha: "Rangpur", Kurigram: "Rangpur", Lalmonirhat: "Rangpur",
  Nilphamari: "Rangpur", Dinajpur: "Rangpur", Thakurgaon: "Rangpur", Panchagarh: "Rangpur",
  // Mymensingh
  Mymensingh: "Mymensingh", Jamalpur: "Mymensingh", Netrokona: "Mymensingh", Sherpur: "Mymensingh",
};

export const DISTRICTS = Object.keys(DISTRICT_DIVISION).sort();

/* district -> upazilas (sub-districts) */
export const UPAZILAS = {
  Gaibandha: ["Gaibandha Sadar", "Sundarganj", "Gobindaganj", "Palashbari", "Sadullapur", "Phulchhari", "Saghata"],
  Rangpur: ["Rangpur Sadar", "Badarganj", "Gangachara", "Kaunia", "Mithapukur", "Pirgachha", "Pirganj", "Taraganj"],
  Kurigram: ["Kurigram Sadar", "Bhurungamari", "Char Rajibpur", "Chilmari", "Phulbari", "Nageshwari", "Rajarhat", "Raumari", "Ulipur"],
  Lalmonirhat: ["Lalmonirhat Sadar", "Aditmari", "Hatibandha", "Kaliganj", "Patgram"],
  Nilphamari: ["Nilphamari Sadar", "Dimla", "Domar", "Jaldhaka", "Kishoreganj", "Saidpur"],
  Dinajpur: ["Dinajpur Sadar", "Birampur", "Birganj", "Biral", "Bochaganj", "Chirirbandar", "Phulbari", "Ghoraghat", "Hakimpur", "Kaharole", "Khansama", "Nawabganj", "Parbatipur"],
  Thakurgaon: ["Thakurgaon Sadar", "Baliadangi", "Haripur", "Pirganj", "Ranisankail"],
  Panchagarh: ["Panchagarh Sadar", "Atwari", "Boda", "Debiganj", "Tetulia"],
  Dhaka: ["Dhamrai", "Dohar", "Keraniganj", "Nawabganj", "Savar", "Tejgaon"],
  Gazipur: ["Gazipur Sadar", "Kaliakair", "Kaliganj", "Kapasia", "Sreepur"],
  Narayanganj: ["Narayanganj Sadar", "Araihazar", "Bandar", "Rupganj", "Sonargaon"],
  Tangail: ["Tangail Sadar", "Basail", "Bhuapur", "Delduar", "Dhanbari", "Ghatail", "Gopalpur", "Kalihati", "Madhupur", "Mirzapur", "Nagarpur", "Sakhipur"],
  Kishoreganj: ["Kishoreganj Sadar", "Austagram", "Bajitpur", "Bhairab", "Hossainpur", "Itna", "Karimganj", "Katiadi", "Kuliarchar", "Mithamain", "Nikli", "Pakundia", "Tarail"],
  Manikganj: ["Manikganj Sadar", "Daulatpur", "Ghior", "Harirampur", "Saturia", "Shivalaya", "Singair"],
  Munshiganj: ["Munshiganj Sadar", "Gazaria", "Lohajang", "Sirajdikhan", "Sreenagar", "Tongibari"],
  Narsingdi: ["Narsingdi Sadar", "Belabo", "Monohardi", "Palash", "Raipura", "Shibpur"],
  Faridpur: ["Faridpur Sadar", "Alfadanga", "Bhanga", "Boalmari", "Charbhadrasan", "Madhukhali", "Nagarkanda", "Sadarpur", "Saltha"],
  Gopalganj: ["Gopalganj Sadar", "Kashiani", "Kotalipara", "Muksudpur", "Tungipara"],
  Madaripur: ["Madaripur Sadar", "Kalkini", "Rajoir", "Shibchar"],
  Rajbari: ["Rajbari Sadar", "Baliakandi", "Goalandaghat", "Kalukhali", "Pangsha"],
  Shariatpur: ["Shariatpur Sadar", "Bhedarganj", "Damudya", "Gosairhat", "Naria", "Zajira"],
  Chattogram: ["Chattogram Sadar", "Anwara", "Banshkhali", "Boalkhali", "Chandanaish", "Fatikchhari", "Hathazari", "Lohagara", "Mirsharai", "Patiya", "Rangunia", "Raozan", "Sandwip", "Satkania", "Sitakunda"],
  "Cox's Bazar": ["Cox's Bazar Sadar", "Chakaria", "Kutubdia", "Maheshkhali", "Pekua", "Ramu", "Teknaf", "Ukhia"],
  Bandarban: ["Bandarban Sadar", "Alikadam", "Lama", "Naikhongchhari", "Rowangchhari", "Ruma", "Thanchi"],
  Rangamati: ["Rangamati Sadar", "Baghaichhari", "Barkal", "Belaichhari", "Kaptai", "Juraichhari", "Langadu", "Naniarchar", "Rajasthali", "Kawkhali"],
  Khagrachhari: ["Khagrachhari Sadar", "Dighinala", "Lakshmichhari", "Mahalchhari", "Manikchhari", "Matiranga", "Panchhari", "Ramgarh"],
  Feni: ["Feni Sadar", "Chhagalnaiya", "Daganbhuiyan", "Fulgazi", "Parshuram", "Sonagazi"],
  Noakhali: ["Noakhali Sadar", "Begumganj", "Chatkhil", "Companiganj", "Hatiya", "Kabirhat", "Senbagh", "Sonaimuri", "Subarnachar"],
  Lakshmipur: ["Lakshmipur Sadar", "Kamalnagar", "Raipur", "Ramganj", "Ramgati"],
  Cumilla: ["Cumilla Adarsha Sadar", "Barura", "Brahmanpara", "Burichang", "Chandina", "Chauddagram", "Daudkandi", "Debidwar", "Homna", "Laksam", "Meghna", "Monohorgonj", "Muradnagar", "Nangalkot", "Sadar Dakshin", "Titas"],
  Chandpur: ["Chandpur Sadar", "Faridganj", "Haimchar", "Haziganj", "Kachua", "Matlab Dakshin", "Matlab Uttar", "Shahrasti"],
  Brahmanbaria: ["Brahmanbaria Sadar", "Akhaura", "Ashuganj", "Bancharampur", "Bijoynagar", "Kasba", "Nabinagar", "Nasirnagar", "Sarail"],
  Rajshahi: ["Boalia", "Bagha", "Bagmara", "Charghat", "Durgapur", "Godagari", "Mohanpur", "Paba", "Puthia", "Tanore"],
  Natore: ["Natore Sadar", "Bagatipara", "Baraigram", "Gurudaspur", "Lalpur", "Naldanga", "Singra"],
  Naogaon: ["Naogaon Sadar", "Atrai", "Badalgachhi", "Dhamoirhat", "Manda", "Mahadevpur", "Niamatpur", "Patnitala", "Porsha", "Raninagar", "Sapahar"],
  "Chapai Nawabganj": ["Chapai Nawabganj Sadar", "Bholahat", "Gomastapur", "Nachole", "Shibganj"],
  Pabna: ["Pabna Sadar", "Atgharia", "Bhangura", "Chatmohar", "Faridpur", "Ishwardi", "Santhia", "Sujanagar"],
  Sirajganj: ["Sirajganj Sadar", "Belkuchi", "Chauhali", "Kamarkhanda", "Kazipur", "Raiganj", "Shahjadpur", "Tarash", "Ullahpara"],
  Bogura: ["Bogura Sadar", "Adamdighi", "Dhunat", "Dhupchanchia", "Gabtali", "Kahaloo", "Nandigram", "Sariakandi", "Shajahanpur", "Sherpur", "Shibganj", "Sonatola"],
  Joypurhat: ["Joypurhat Sadar", "Akkelpur", "Kalai", "Khetlal", "Panchbibi"],
  Khulna: ["Khulna Sadar", "Batiaghata", "Dacope", "Dumuria", "Dighalia", "Koyra", "Paikgachha", "Phultala", "Rupsha", "Terokhada"],
  Bagerhat: ["Bagerhat Sadar", "Chitalmari", "Fakirhat", "Kachua", "Mollahat", "Mongla", "Morrelganj", "Rampal", "Sarankhola"],
  Satkhira: ["Satkhira Sadar", "Assasuni", "Debhata", "Kalaroa", "Kaliganj", "Shyamnagar", "Tala"],
  Jashore: ["Jashore Sadar", "Abhaynagar", "Bagherpara", "Chaugachha", "Jhikargachha", "Keshabpur", "Manirampur", "Sharsha"],
  Jhenaidah: ["Jhenaidah Sadar", "Harinakunda", "Kaliganj", "Kotchandpur", "Maheshpur", "Shailkupa"],
  Magura: ["Magura Sadar", "Mohammadpur", "Shalikha", "Sreepur"],
  Narail: ["Narail Sadar", "Kalia", "Lohagara"],
  Kushtia: ["Kushtia Sadar", "Bheramara", "Daulatpur", "Khoksa", "Kumarkhali", "Mirpur"],
  Chuadanga: ["Chuadanga Sadar", "Alamdanga", "Damurhuda", "Jibannagar"],
  Meherpur: ["Meherpur Sadar", "Gangni", "Mujibnagar"],
  Barishal: ["Barishal Sadar", "Agailjhara", "Babuganj", "Bakerganj", "Banaripara", "Gaurnadi", "Hizla", "Mehendiganj", "Muladi", "Wazirpur"],
  Bhola: ["Bhola Sadar", "Burhanuddin", "Char Fasson", "Daulatkhan", "Lalmohan", "Manpura", "Tazumuddin"],
  Patuakhali: ["Patuakhali Sadar", "Bauphal", "Dashmina", "Dumki", "Galachipa", "Kalapara", "Mirzaganj", "Rangabali"],
  Pirojpur: ["Pirojpur Sadar", "Bhandaria", "Kawkhali", "Mathbaria", "Nazirpur", "Nesarabad", "Zianagar"],
  Barguna: ["Barguna Sadar", "Amtali", "Bamna", "Betagi", "Patharghata", "Taltali"],
  Jhalokati: ["Jhalokati Sadar", "Kathalia", "Nalchity", "Rajapur"],
  Sylhet: ["Sylhet Sadar", "Balaganj", "Beanibazar", "Bishwanath", "Companiganj", "Dakshin Surma", "Fenchuganj", "Golapganj", "Gowainghat", "Jaintiapur", "Kanaighat", "Osmani Nagar", "Zakiganj"],
  Moulvibazar: ["Moulvibazar Sadar", "Barlekha", "Juri", "Kamalganj", "Kulaura", "Rajnagar", "Sreemangal"],
  Habiganj: ["Habiganj Sadar", "Ajmiriganj", "Bahubal", "Baniyachong", "Chunarughat", "Lakhai", "Madhabpur", "Nabiganj", "Shaistaganj"],
  Sunamganj: ["Sunamganj Sadar", "Bishwambarpur", "Chhatak", "Derai", "Dharampasha", "Dowarabazar", "Jagannathpur", "Jamalganj", "Sulla", "Tahirpur", "Dakshin Sunamganj"],
  Mymensingh: ["Mymensingh Sadar", "Bhaluka", "Dhobaura", "Fulbaria", "Gaffargaon", "Gauripur", "Haluaghat", "Ishwarganj", "Muktagachha", "Nandail", "Phulpur", "Trishal", "Tarakanda"],
  Jamalpur: ["Jamalpur Sadar", "Baksiganj", "Dewanganj", "Islampur", "Madarganj", "Melandaha", "Sarishabari"],
  Netrokona: ["Netrokona Sadar", "Atpara", "Barhatta", "Durgapur", "Kalmakanda", "Kendua", "Khaliajuri", "Madan", "Mohanganj", "Purbadhala"],
  Sherpur: ["Sherpur Sadar", "Jhenaigati", "Nakla", "Nalitabari", "Sreebardi"],
};

/* Gaibandha unions, by upazila (home-district granularity) */
export const GAIBANDHA_UNIONS = {
  "Gaibandha Sadar": ["Lakshmipur", "Malibari", "Kuptola", "Boali", "Gidari", "Kholahati", "Ramchandrapur", "Mollarchar", "Kamarjani", "Ghagoa", "Badiakhali", "Bortharia"],
  Sundarganj: ["Belka", "Dahabanda", "Kanchibari", "Chandipur", "Chhaparhati", "Shantiram", "Sarbananda", "Sonaroy", "Tarapur", "Bamandanga", "Dhopadanga", "Haripur", "Ramjibon", "Shovaganj", "Sripur"],
  Gobindaganj: ["Darbasta", "Phulbari", "Gumaniganj", "Harirampur", "Kamardaha", "Kamdia", "Katabari", "Kochasahar", "Mahimaganj", "Nakai", "Rajahar", "Rakhalburuj", "Sapmara", "Shakhahar", "Shibpur", "Sughatta", "Talukkanupur"],
  Palashbari: ["Barishal", "Betkapa", "Harinathpur", "Hosenpur", "Kishoregari", "Mahadipur", "Monohorpur", "Palashbari", "Pobnapur"],
  Sadullapur: ["Bonarpara", "Damodarpur", "Dhaperhat", "Faridpur", "Idilpur", "Jamalpur", "Kamarpara", "Khamar", "Naldanga", "Rasulpur", "Banagram"],
  Phulchhari: ["Phulchhari", "Kanchipara", "Erendabari", "Gajaria", "Phulchhari Sadar", "Udakhali", "Uria"],
  Saghata: ["Bharatkhali", "Ghuridaha", "Holdia", "Jumarbari", "Kachua", "Kamaler Para", "Muktinagar", "Padumshahar", "Saghata"],
};

export function districtsOf(division) {
  return DISTRICTS.filter((d) => DISTRICT_DIVISION[d] === division);
}
export function upazilasOf(district) {
  return UPAZILAS[district] || [];
}
export function unionsOf(district, upazila) {
  if (district === "Gaibandha") return GAIBANDHA_UNIONS[upazila] || [];
  return [];
}
