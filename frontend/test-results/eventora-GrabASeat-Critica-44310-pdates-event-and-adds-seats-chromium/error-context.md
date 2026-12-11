# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: eventora.spec.ts >> GrabASeat Critical User Journeys >> admin creates event, updates event, and adds seats
- Location: e2e\eventora.spec.ts:50:3

# Error details

```
TypeError: page.getAllByRole is not a function
```

# Page snapshot

```yaml
- generic [ref=e3]:
  - banner [ref=e4]:
    - generic [ref=e5]:
      - generic [ref=e6]:
        - link "GrabASeat" [ref=e7] [cursor=pointer]:
          - /url: /
        - navigation "Primary navigation" [ref=e20]:
          - link "Discover" [ref=e21] [cursor=pointer]:
            - /url: /
          - link "My Bookings" [ref=e24] [cursor=pointer]:
            - /url: /bookings
          - link "Admin" [ref=e27] [cursor=pointer]:
            - /url: ""
      - generic [ref=e31]:
        - button "Quick search events" [ref=e32]:
          - generic [ref=e33]: Search Events...
          - generic [ref=e38]: Ctrl + K
        - generic [ref=e39]:
          - generic "admin@grabaseat.com" [ref=e40]: G
          - generic [ref=e41]:
            - paragraph [ref=e42]: GrabASeat Admin
            - paragraph [ref=e43]: admin
          - button "Sign out" [ref=e44]
  - main [ref=e49]:
    - generic [ref=e50]:
      - generic [ref=e51]:
        - generic [ref=e52]:
          - paragraph [ref=e53]: Admin Console
          - heading "Event Management" [level=1] [ref=e54]
          - paragraph [ref=e55]: Create, update, and manage seat inventory across all GrabASeat events.
        - button "Create Event" [ref=e56]
      - generic [ref=e58]:
        - generic [ref=e59]:
          - paragraph [ref=e60]: Total Events
          - paragraph [ref=e61]: "18"
        - generic [ref=e62]:
          - paragraph [ref=e63]: Upcoming
          - paragraph [ref=e64]: "16"
        - generic [ref=e65]:
          - paragraph [ref=e66]: Sold Out
          - paragraph [ref=e67]: "2"
        - generic [ref=e68]:
          - paragraph [ref=e69]: Available Seats
          - paragraph [ref=e70]: "1185"
      - generic [ref=e71]:
        - searchbox "Filter admin events" [ref=e73]
        - combobox "Filter by category" [ref=e74]:
          - option "All Categories" [selected]
          - option "Concert"
          - option "Conference"
          - option "Sports"
          - option "Theatre"
          - option "Workshop"
          - option "Festival"
          - option "Comedy"
      - table [ref=e77]:
        - rowgroup [ref=e78]:
          - row [ref=e79]:
            - columnheader "Code" [ref=e80]
            - columnheader "Event" [ref=e81]
            - columnheader "Category" [ref=e82]
            - columnheader "Date" [ref=e83]
            - columnheader "Price" [ref=e84]
            - columnheader "Seats" [ref=e85]
            - columnheader "Actions" [ref=e86]
        - rowgroup [ref=e87]:
          - row [ref=e88]:
            - cell "EVT-PST-001" [ref=e89]
            - cell [ref=e90]:
              - paragraph [ref=e91]: Spring Jazz Retrospective
              - paragraph [ref=e92]: The Velvet Lounge
            - cell "Concert" [ref=e93]
            - cell "Tue, Dec 1, 2026, 10:30 PM Past" [ref=e95]:
              - text: Tue, Dec 1, 2026, 10:30 PM
              - generic [ref=e96]: Past
            - cell "$40.00" [ref=e98]
            - cell "15" [ref=e99]
            - cell [ref=e101]:
              - generic [ref=e102]:
                - button "Add seats to Spring Jazz Retrospective" [ref=e103]
                - button "Edit Spring Jazz Retrospective" [ref=e106]
                - button "Delete Spring Jazz Retrospective" [ref=e109]
          - row [ref=e113]:
            - cell "EVT-PST-002" [ref=e114]
            - cell [ref=e115]:
              - paragraph [ref=e116]: API Craftsmanship Meetup
              - paragraph [ref=e117]: Founders Hub Studio
            - cell "Conference" [ref=e118]
            - cell "Mon, Dec 7, 2026, 10:30 PM Past" [ref=e120]:
              - text: Mon, Dec 7, 2026, 10:30 PM
              - generic [ref=e121]: Past
            - cell "$25.00" [ref=e123]
            - cell "20" [ref=e124]
            - cell [ref=e126]:
              - generic [ref=e127]:
                - button "Add seats to API Craftsmanship Meetup" [ref=e128]
                - button "Edit API Craftsmanship Meetup" [ref=e131]
                - button "Delete API Craftsmanship Meetup" [ref=e134]
          - row [ref=e138]:
            - cell "A5GH578J" [ref=e139]
            - cell [ref=e140]:
              - paragraph [ref=e141]: DoomsDay
              - paragraph [ref=e142]: Prasads PCX
            - cell "Theatre" [ref=e143]
            - cell "Wed, Dec 16, 2026, 1:13 AM" [ref=e145]
            - cell "$50.00" [ref=e146]
            - cell "97" [ref=e147]
            - cell [ref=e149]:
              - generic [ref=e150]:
                - button "Add seats to DoomsDay" [ref=e151]
                - button "Edit DoomsDay" [ref=e154]
                - button "Delete DoomsDay" [ref=e157]
          - row [ref=e161]:
            - cell "EVT-CON-101" [ref=e162]
            - cell [ref=e163]:
              - paragraph [ref=e164]: Midnight Symphony Orchestra
              - paragraph [ref=e165]: Symphony Hall, Downtown
            - cell "Concert" [ref=e166]
            - cell "Thu, Dec 17, 2026, 5:30 PM" [ref=e168]
            - cell "$75.00" [ref=e169]
            - cell "113" [ref=e170]
            - cell [ref=e172]:
              - generic [ref=e173]:
                - button "Add seats to Midnight Symphony Orchestra" [ref=e174]
                - button "Edit Midnight Symphony Orchestra" [ref=e177]
                - button "Delete Midnight Symphony Orchestra" [ref=e180]
          - row [ref=e184]:
            - cell "EVT-CNF-102" [ref=e185]
            - cell [ref=e186]:
              - paragraph [ref=e187]: Future of Distributed Systems Summit
              - paragraph [ref=e188]: Metro Convention Center
            - cell "Conference" [ref=e189]
            - cell "Sun, Dec 20, 2026, 7:30 AM" [ref=e191]
            - cell "$199.00" [ref=e192]
            - cell "81" [ref=e193]
            - cell [ref=e195]:
              - generic [ref=e196]:
                - button "Add seats to Future of Distributed Systems Summit" [ref=e197]
                - button "Edit Future of Distributed Systems Summit" [ref=e200]
                - button "Delete Future of Distributed Systems Summit" [ref=e203]
          - row [ref=e207]:
            - cell "EVT-SPT-103" [ref=e208]
            - cell [ref=e209]:
              - paragraph [ref=e210]: City Derby Championship Final
              - paragraph [ref=e211]: National Arena
            - cell "Sports" [ref=e212]
            - cell "Tue, Dec 22, 2026, 4:30 PM" [ref=e214]
            - cell "$65.00" [ref=e215]
            - cell "0" [ref=e216]
            - cell [ref=e218]:
              - generic [ref=e219]:
                - button "Add seats to City Derby Championship Final" [ref=e220]
                - button "Edit City Derby Championship Final" [ref=e223]
                - button "Delete City Derby Championship Final" [ref=e226]
          - row [ref=e230]:
            - cell "EVT-THT-104" [ref=e231]
            - cell [ref=e232]:
              - paragraph [ref=e233]: The Glass Horizon
              - paragraph [ref=e234]: Grand Lyric Theatre
            - cell "Theatre" [ref=e235]
            - cell "Thu, Dec 24, 2026, 6:30 PM" [ref=e237]
            - cell "$58.50" [ref=e238]
            - cell "44" [ref=e239]
            - cell [ref=e241]:
              - generic [ref=e242]:
                - button "Add seats to The Glass Horizon" [ref=e243]
                - button "Edit The Glass Horizon" [ref=e246]
                - button "Delete The Glass Horizon" [ref=e249]
          - row [ref=e253]:
            - cell "EVT-CON-105" [ref=e254]
            - cell [ref=e255]:
              - paragraph [ref=e256]: Neon Indie Acoustic Night
              - paragraph [ref=e257]: The Velvet Lounge
            - cell "Concert" [ref=e258]
            - cell "Sat, Dec 26, 2026, 7:30 PM" [ref=e260]
            - cell "$42.00" [ref=e261]
            - cell "32" [ref=e262]
            - cell [ref=e264]:
              - generic [ref=e265]:
                - button "Add seats to Neon Indie Acoustic Night" [ref=e266]
                - button "Edit Neon Indie Acoustic Night" [ref=e269]
                - button "Delete Neon Indie Acoustic Night" [ref=e272]
          - row [ref=e276]:
            - cell "EVT-WKS-106" [ref=e277]
            - cell [ref=e278]:
              - paragraph [ref=e279]: Clean Architecture & TDD Masterclass
              - paragraph [ref=e280]: Founders Hub Studio
            - cell "Workshop" [ref=e281]
            - cell "Mon, Dec 28, 2026, 8:30 AM" [ref=e283]
            - cell "$149.00" [ref=e284]
            - cell "18" [ref=e285]
            - cell [ref=e287]:
              - generic [ref=e288]:
                - button "Add seats to Clean Architecture & TDD Masterclass" [ref=e289]
                - button "Edit Clean Architecture & TDD Masterclass" [ref=e292]
                - button "Delete Clean Architecture & TDD Masterclass" [ref=e295]
          - row [ref=e299]:
            - cell "EVT-FST-107" [ref=e300]
            - cell [ref=e301]:
              - paragraph [ref=e302]: Autumn Lantern & Jazz Festival
              - paragraph [ref=e303]: Riverside Botanical Park
            - cell "Festival" [ref=e304]
            - cell "Thu, Dec 31, 2026, 2:30 PM" [ref=e306]
            - cell "$55.00" [ref=e307]
            - cell "250" [ref=e308]
            - cell [ref=e310]:
              - generic [ref=e311]:
                - button "Add seats to Autumn Lantern & Jazz Festival" [ref=e312]
                - button "Edit Autumn Lantern & Jazz Festival" [ref=e315]
                - button "Delete Autumn Lantern & Jazz Festival" [ref=e318]
          - row [ref=e322]:
            - cell "EVT-CMD-108" [ref=e323]
            - cell [ref=e324]:
              - paragraph [ref=e325]: Late Night Stand-Up Showcase
              - paragraph [ref=e326]: Brickhouse Comedy Club
            - cell "Comedy" [ref=e327]
            - cell "Sat, Jan 2, 2027, 7:30 PM" [ref=e329]
            - cell "$35.00" [ref=e330]
            - cell "0" [ref=e331]
            - cell [ref=e333]:
              - generic [ref=e334]:
                - button "Add seats to Late Night Stand-Up Showcase" [ref=e335]
                - button "Edit Late Night Stand-Up Showcase" [ref=e338]
                - button "Delete Late Night Stand-Up Showcase" [ref=e341]
          - row [ref=e345]:
            - cell "EVT-CNF-109" [ref=e346]
            - cell [ref=e347]:
              - paragraph [ref=e348]: Product Design Systems Forum
              - paragraph [ref=e349]: Harborfront Pavilion
            - cell "Conference" [ref=e350]
            - cell "Tue, Jan 5, 2027, 7:30 AM" [ref=e352]
            - cell "$129.00" [ref=e353]
            - cell "60" [ref=e354]
            - cell [ref=e356]:
              - generic [ref=e357]:
                - button "Add seats to Product Design Systems Forum" [ref=e358]
                - button "Edit Product Design Systems Forum" [ref=e361]
                - button "Delete Product Design Systems Forum" [ref=e364]
          - row [ref=e368]:
            - cell "EVT-SPT-110" [ref=e369]
            - cell [ref=e370]:
              - paragraph [ref=e371]: Grand Slam Indoor Tennis Exhibition
              - paragraph [ref=e372]: Metro Sports Dome
            - cell "Sports" [ref=e373]
            - cell "Fri, Jan 8, 2027, 1:30 PM" [ref=e375]
            - cell "$95.00" [ref=e376]
            - cell "140" [ref=e377]
            - cell [ref=e379]:
              - generic [ref=e380]:
                - button "Add seats to Grand Slam Indoor Tennis Exhibition" [ref=e381]
                - button "Edit Grand Slam Indoor Tennis Exhibition" [ref=e384]
                - button "Delete Grand Slam Indoor Tennis Exhibition" [ref=e387]
          - row [ref=e391]:
            - cell "EVT-THT-111" [ref=e392]
            - cell [ref=e393]:
              - paragraph [ref=e394]: A Winter's Tale Reimagined
              - paragraph [ref=e395]: Royal Playhouse
            - cell "Theatre" [ref=e396]
            - cell "Mon, Jan 11, 2027, 5:30 PM" [ref=e398]
            - cell "$62.00" [ref=e399]
            - cell "75" [ref=e400]
            - cell [ref=e402]:
              - generic [ref=e403]:
                - button "Add seats to A Winter's Tale Reimagined" [ref=e404]
                - button "Edit A Winter's Tale Reimagined" [ref=e407]
                - button "Delete A Winter's Tale Reimagined" [ref=e410]
          - row [ref=e414]:
            - cell "EVT-CON-112" [ref=e415]
            - cell [ref=e416]:
              - paragraph [ref=e417]: Electronic Horizons Live
              - paragraph [ref=e418]: Warehouse 9
            - cell "Concert" [ref=e419]
            - cell "Fri, Jan 15, 2027, 8:30 PM" [ref=e421]
            - cell "$68.00" [ref=e422]
            - cell "90" [ref=e423]
            - cell [ref=e425]:
              - generic [ref=e426]:
                - button "Add seats to Electronic Horizons Live" [ref=e427]
                - button "Edit Electronic Horizons Live" [ref=e430]
                - button "Delete Electronic Horizons Live" [ref=e433]
          - row [ref=e437]:
            - cell "EVT-WKS-113" [ref=e438]
            - cell [ref=e439]:
              - paragraph [ref=e440]: PostgreSQL Performance Tuning Lab
              - paragraph [ref=e441]: Tech Campus Auditorium
            - cell "Workshop" [ref=e442]
            - cell "Tue, Jan 19, 2027, 8:30 AM" [ref=e444]
            - cell "$110.00" [ref=e445]
            - cell "25" [ref=e446]
            - cell [ref=e448]:
              - generic [ref=e449]:
                - button "Add seats to PostgreSQL Performance Tuning Lab" [ref=e450]
                - button "Edit PostgreSQL Performance Tuning Lab" [ref=e453]
                - button "Delete PostgreSQL Performance Tuning Lab" [ref=e456]
          - row [ref=e460]:
            - cell "EVT-FST-114" [ref=e461]
            - cell [ref=e462]:
              - paragraph [ref=e463]: Indie Film & Score Gala
              - paragraph [ref=e464]: Civic Cinema Palace
            - cell "Festival" [ref=e465]
            - cell "Sat, Jan 23, 2027, 4:30 PM" [ref=e467]
            - cell "$48.00" [ref=e468]
            - cell "110" [ref=e469]
            - cell [ref=e471]:
              - generic [ref=e472]:
                - button "Add seats to Indie Film & Score Gala" [ref=e473]
                - button "Edit Indie Film & Score Gala" [ref=e476]
                - button "Delete Indie Film & Score Gala" [ref=e479]
          - row [ref=e483]:
            - cell "EVT-CON-115" [ref=e484]
            - cell [ref=e485]:
              - paragraph [ref=e486]: Chamber Strings at Sunset
              - paragraph [ref=e487]: Conservatory Garden Hall
            - cell "Concert" [ref=e488]
            - cell "Tue, Jan 26, 2027, 4:30 PM" [ref=e490]
            - cell "$52.00" [ref=e491]
            - cell "50" [ref=e492]
            - cell [ref=e494]:
              - generic [ref=e495]:
                - button "Add seats to Chamber Strings at Sunset" [ref=e496]
                - button "Edit Chamber Strings at Sunset" [ref=e499]
                - button "Delete Chamber Strings at Sunset" [ref=e502]
      - dialog "Create New Event" [ref=e506]:
        - generic [ref=e507]:
          - generic [ref=e508]:
            - heading "Create New Event" [level=2] [ref=e509]
            - button "Close dialog" [ref=e510]
          - generic [ref=e515]:
            - generic [ref=e516]:
              - generic [ref=e517]:
                - generic [ref=e518]: Event Code
                - textbox "Event Code" [ref=e520]:
                  - /placeholder: EVT-2026
                  - text: E2E-631213
              - generic [ref=e521]:
                - generic [ref=e522]: Category
                - combobox "Category" [ref=e523]:
                  - option "Concert" [selected]
                  - option "Conference"
                  - option "Sports"
                  - option "Theatre"
                  - option "Workshop"
                  - option "Festival"
                  - option "Comedy"
            - generic [ref=e524]:
              - generic [ref=e525]: Event Name
              - textbox "Event Name" [ref=e527]:
                - /placeholder: Midnight Symphony Orchestra
                - text: E2E Test Gala
            - generic [ref=e528]:
              - generic [ref=e529]: Venue
              - textbox "Venue" [ref=e531]:
                - /placeholder: Symphony Hall
                - text: E2E Grand Hall
            - generic [ref=e532]:
              - generic [ref=e533]:
                - generic [ref=e534]: Start Date & Time
                - textbox "Start Date & Time" [ref=e536]: 2030-06-15T19:00
              - generic [ref=e537]:
                - generic [ref=e538]: Ticket Price ($)
                - spinbutton "Ticket Price ($)" [ref=e540]: "75.00"
              - generic [ref=e541]:
                - generic [ref=e542]: Available Seats
                - spinbutton "Available Seats" [active] [ref=e544]: "50"
            - generic [ref=e545]:
              - generic [ref=e546]: Description (optional)
              - textbox "Description (optional)" [ref=e547]
            - generic [ref=e548]:
              - button "Cancel" [ref=e549]
              - button "Create Event" [ref=e550]
```

# Test source

```ts
  1  | import { expect, test } from '@playwright/test'
  2  | 
  3  | test.describe('GrabASeat Critical User Journeys', () => {
  4  |   test('customer registration, discovery, booking, cancellation, and admin isolation', async ({
  5  |     page,
  6  |   }) => {
  7  |     const uniqueEmail = `e2e-${Date.now()}@example.com`
  8  | 
  9  |     // 1. Register
  10 |     await page.goto('/register')
  11 |     await page.getByLabel(/full name/i).fill('E2E Customer')
  12 |     await page.getByLabel(/email address/i).fill(uniqueEmail)
  13 |     await page.getByLabel(/^password$/i).fill('SecurePass123!')
  14 |     await page.getByRole('button', { name: /create account/i }).click()
  15 | 
  16 |     await expect(page).toHaveURL(/\/login/)
  17 | 
  18 |     // 2. Login
  19 |     await page.getByLabel(/email address/i).fill(uniqueEmail)
  20 |     await page.getByLabel(/^password$/i).fill('SecurePass123!')
  21 |     await page.getByRole('button', { name: /sign in/i }).click()
  22 | 
  23 |     await expect(page.getByRole('heading', { name: /discover live events/i })).toBeVisible()
  24 | 
  25 |     // 3. Search & Filter
  26 |     await page.getByRole('button', { name: 'Concert' }).click()
  27 |     await expect(page.getByText('Midnight Symphony Orchestra')).toBeVisible()
  28 | 
  29 |     // 4. Book multiple tickets
  30 |     const targetCard = page.locator('article', { hasText: 'Midnight Symphony Orchestra' })
  31 |     await targetCard.getByRole('button', { name: /book tickets/i }).click()
  32 |     await page.getByRole('button', { name: /increase tickets/i }).click()
  33 |     await page.getByRole('button', { name: /confirm booking/i }).click()
  34 | 
  35 |     await expect(page.getByText(/your tickets are reserved/i)).toBeVisible()
  36 |     await page.getByRole('link', { name: /view my bookings/i }).click()
  37 | 
  38 |     // 5. Verify in My Bookings and cancel
  39 |     await expect(page.getByRole('heading', { name: /my bookings/i })).toBeVisible()
  40 |     await expect(page.getByText('Midnight Symphony Orchestra').first()).toBeVisible()
  41 |     await page.getByRole('button', { name: /cancel booking/i }).first().click()
  42 |     await page.getByRole('button', { name: /confirm cancel/i }).click()
  43 |     await expect(page.getByText(/was cancelled/i)).toBeVisible()
  44 | 
  45 |     // 6. Customer cannot access /admin
  46 |     await page.goto('/admin')
  47 |     await expect(page.getByRole('heading', { name: /discover live events/i })).toBeVisible()
  48 |   })
  49 | 
  50 |   test('admin creates event, updates event, and adds seats', async ({ page }) => {
  51 |     const code = `E2E-${Date.now().toString().slice(-6)}`
  52 | 
  53 |     await page.goto('/login')
  54 |     await page.getByLabel(/email address/i).fill('admin@grabaseat.com')
  55 |     await page.getByLabel(/^password$/i).fill('AdminPass123!')
  56 |     await page.getByRole('button', { name: /sign in/i }).click()
  57 | 
  58 |     await expect(page.getByRole('heading', { name: /event management/i })).toBeVisible()
  59 | 
  60 |     // Create event
  61 |     await page.getByRole('button', { name: /create event/i }).click()
  62 |     await page.getByLabel(/event code/i).fill(code)
  63 |     await page.getByLabel(/event name/i).fill('E2E Test Gala')
  64 |     await page.getByLabel(/venue/i).fill('E2E Grand Hall')
  65 |     await page.getByLabel(/start date & time/i).fill('2030-06-15T19:00')
  66 |     await page.getByLabel(/ticket price/i).fill('75.00')
  67 |     await page.getByLabel(/available seats/i).fill('50')
  68 | 
> 69 |     const submitBtns = page.getAllByRole('button', { name: /create event/i })
     |                             ^ TypeError: page.getAllByRole is not a function
  70 |     await submitBtns[submitBtns.length - 1].click()
  71 |     await expect(page.getByText(/saved successfully/i)).toBeVisible()
  72 | 
  73 |     // Add seats
  74 |     await page.getByRole('button', { name: `Add seats to E2E Test Gala` }).click()
  75 |     await page.getByLabel(/seats to add/i).fill('25')
  76 |     await page.getByRole('button', { name: /^add seats$/i }).click()
  77 |     await expect(page.getByText(/available seats: 75/i)).toBeVisible()
  78 | 
  79 |     // Edit event
  80 |     await page.getByRole('button', { name: `Edit E2E Test Gala` }).click()
  81 |     await page.getByLabel(/event name/i).fill('E2E Test Gala Updated')
  82 |     await page.getByRole('button', { name: /save changes/i }).click()
  83 |     await expect(page.getByText('E2E Test Gala Updated')).toBeVisible()
  84 |   })
  85 | })
  86 | 
```