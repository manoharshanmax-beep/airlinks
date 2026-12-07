# Airlinks source audit

Reviewed 7 December 2026. The [homepage](https://airlinks.in/) renders its catalogue in JavaScript. The review followed the public modules loaded by that homepage. List appearance establishes what the source advertises. It cannot establish current tariffs, capacity, contracts or consent to republish customer endorsements.

## Business identity and contacts

| Item | Source observation and treatment |
| --- | --- |
| Brand | The brand configuration uses Airlinks and Travel Smarter. The initial HTML title uses Airlinksin. The legal configuration uses AirLinks Travel Smarter. The new site retains the Airlinks identity and original teal geometric artwork. |
| Positioning | Flights, hotels, airport transfers and 24/7 international support. The About screen describes making global travel easier for families, individuals and business travellers. |
| Email | Brand configuration and footer use support@airlinksin.com. Ticketing materials also mention support@airlinks.in. The site displays the configured support inbox. Automated mail requires verified sender settings. The source’s referral sender is airlinksin@gmail.com. |
| Telephone | Configuration lists +1 (800) 555-2400 and +1 (800) 555-9111. The live contact fields await owner confirmation. |
| WhatsApp | Referral sharing opens a generic WhatsApp share URL. The reviewed modules do not establish a business recipient. |
| Office | The privacy-policy screen contains a mailing address at 123 Market Street, Suite 400, San Francisco, CA 94105. The contact configuration identifies no visitor office or verified pin. Office directions await owner confirmation. |
| Registrations | Source strings identify Florida ST150316 and India NIDHI DTN000077. Regulatory status needs independent verification before using those claims in promotional material. |

Sources: [public configuration](https://airlinks.in/src/core/config.js), [original logo](https://airlinks.in/assets/images/logo.svg), [header and footer](https://airlinks.in/src/core/components.js), [About, privacy and terms](https://airlinks.in/src/ui/pages.js), [ticketing](https://airlinks.in/src/features/flight-ticketing.js).

## Tour inventory

The listed figures below are USD source values for the owner’s review. The application’s public seed leaves sale prices and dates empty. Itineraries and inclusions provide context for customers requesting a quote.

| Source package | Duration | Source regular / displayed price | Route or highlights |
| --- | --- | --- | --- |
| Maldives Honeymoon Bliss | 6 days / 5 nights | $2,899 / $2,299 | Sandbank, spa, snorkelling and sunset dolphin cruise |
| Bali Discovery | 7 days / 6 nights | $1,499 / $1,199 | Kuta, Tanah Lot, Ubud, Tegallalang and Mount Batur |
| Dubai Luxury Weekend | 4 days / 3 nights | $1,899 / $1,599 | Dubai Marina, Burj Khalifa, Dubai Mall, desert safari and gold souk |
| European Capitals Grand Tour | 12 days / 11 nights | $4,299 / $3,799 | Paris, Amsterdam and Berlin |
| Paris stay | 5 nights | $1,299 per person | Seine cruise and Eiffel Tower |
| Bali stay | 7 nights | $1,099 per person | Beachfront villa and Ubud |
| Tokyo stay | 6 nights | $1,899 per person | Rail pass, Mount Fuji and sushi-making |
| Reykjavík stay | 8 nights | $2,299 per person | Ring Road, Blue Lagoon and glacier hike |
| Dubai stay | 5 nights | $1,799 per person | Resort, Burj Khalifa and desert safari |
| Bangkok & Phuket stay | 10 nights | $1,499 per person | Temples and Phi Phi Islands |
| USA STEM, NASA & Technology Exposure Tour | Suggested Florida programme, 8 days / 7 nights | Budget $2,500–$3,500, standard $3,500–$4,500 and premium $4,500–$6,000 per student for different lengths | Orlando, Kennedy Space Center, University of Central Florida, Universal Studios and Cocoa Beach |

The source labels the first four listings Published. It lists the next six separately as holiday stays. A city may therefore appear with distinct durations and activities. No day count has been assumed for packages that publish only nights. The school itinerary is explicitly suggested. No published India-domestic leisure tour or dated package inventory was identified. Indian airports, example family rentals and domestic transfers are separate categories.

Sources: [public destination and holiday records](https://airlinks.in/src/core/data.js), [holiday management](https://airlinks.in/src/admin/package-management.js), [package planner](https://airlinks.in/src/features/packages-booking.js), [Florida programme](https://airlinks.in/src/features/stem-tour.js).

## Geography and media

The original Discover reel features Paris, Bali, Tokyo, Reykjavík, Rome, Bangkok, New York and Dubai. Maldives and Orlando come from the honeymoon and education itineraries. Amsterdam, Berlin and Phuket appear as itinerary stops. Bali and Maldives use Ubud and Malé as representative positions. Each destination record links to its GeoNames place entry. Animated paths from India are illustrative and do not establish direct flights.

The public destination records reference eight Unsplash posters and eight Pixabay videos. Other Unsplash pictures illustrate lodging categories. The four prebuilt packages have blank image fields. Destination photographs added to their pages illustrate the location and make no supplier or property representation.

Sources: [destination media records](https://airlinks.in/src/core/data.js), [Discover viewer](https://airlinks.in/src/features/discover.js), [GeoNames attribution and licence](https://www.geonames.org/about.html).

## Enquiries, services and business approval

The published navigation and screens include flight and hotel enquiries, package planning, airport pickup and drop-off, school transport, bus and cruise travel, international documentation and visa assistance, translation, embassy contacts, insurance, group STEM tours, short-term family stays and India–USA Parcel Connect. The legacy site includes group enquiry forms and an agent review workflow. Its base travel API configuration is explicitly identified as a placeholder, and its default email configuration is disabled. No live supplier or gateway credentials were carried over.

Three five-star endorsements appear in hard-coded homepage cards under Aanya P., Marcus L. and Sofia R. They concern Paris pickup, school transport and passport assistance. Similar names recur in seeded users and leadership text. Brand metrics, review counts, review consent and client attribution remain unconfirmed. The testimonials collection starts empty.

The original welcome banner and promotion configuration reference AAA10, WELCOME15, SUMMER25, CORP500 and an expired test code. Current commercial validity requires owner confirmation. The application imports no live discount, referral award, blanket cancellation or refund claim, legal guarantee, review, booking or customer identity from those defaults.

Sources: [public pages](https://airlinks.in/src/ui/pages.js), [configuration and promotions](https://airlinks.in/src/core/config.js), [support and services](https://airlinks.in/src/ui/screens.js), [transfer](https://airlinks.in/src/features/airport-transfer.js), [school transport](https://airlinks.in/src/features/school-drop.js), [bus and cruise](https://airlinks.in/src/features/bus-cruise.js), [family stays](https://airlinks.in/src/features/family-rental.js), [Parcel Connect](https://airlinks.in/src/features/parcel-connect.js).
