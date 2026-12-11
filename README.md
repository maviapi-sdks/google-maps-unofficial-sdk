# Google Maps Unofficial SDK

Unofficial **Google Maps API** client for Python, JavaScript/TypeScript, Go, PHP, Ruby, Java and C#. Places from Google Maps as JSON: search places by keyword and area, find nearby places by category, and fetch the details of one place.

- **5 endpoints**, each returning JSON, with one method per endpoint in every language.
- **Works with no setup.** With no key, a client uses a shared demo key (30 requests a minute and 300 a day per network).
- **Your own key lifts the limit.** [Create a free key](https://maviapi.com/sign-up?utm_source=github&utm_medium=readme&utm_campaign=sdk-maps-google): a 7-day trial with 5,000 credits, no card.
- **Kept working.** The API is hosted by [maviapi](https://maviapi.com/apis/maps-google?utm_source=github&utm_medium=readme&utm_campaign=sdk-maps-google), which monitors it and repairs it when the website changes.

> This project is not affiliated with, endorsed by or sponsored by Google Maps (maps.google.com). All trademarks belong to their owners.

## Quick start

### Python

```bash
pip install "git+https://github.com/maviapi-sdks/google-maps-unofficial-sdk#subdirectory=python"
```

```python
from google_maps_sdk import GoogleMapsClient

client = GoogleMapsClient()  # or GoogleMapsClient("mvk_live_...")
result = client.search_places(query="coffee")
print(result)
```

### JavaScript / TypeScript

```bash
npm install github:maviapi-sdks/google-maps-unofficial-sdk
```

```javascript
import { GoogleMapsClient } from "google-maps-unofficial-sdk";

const client = new GoogleMapsClient(); // or new GoogleMapsClient({ apiKey: "mvk_live_..." })
const result = await client.searchPlaces({ query: "coffee" });
console.log(result);
```

### Go

```bash
go get github.com/maviapi-sdks/google-maps-unofficial-sdk
```

```go
package main

import (
	"context"
	"fmt"
	"log"

	googlemaps "github.com/maviapi-sdks/google-maps-unofficial-sdk"
)

func main() {
	client := googlemaps.New("") // or googlemaps.New("mvk_live_...")
	result, err := client.SearchPlaces(context.Background(), googlemaps.Params{"query": "coffee"})
	if err != nil {
		log.Fatal(err)
	}
	fmt.Println(string(result))
}
```

### PHP

```bash
composer config repositories.google-maps-unofficial-sdk vcs https://github.com/maviapi-sdks/google-maps-unofficial-sdk
composer require maviapi-sdks/google-maps-unofficial-sdk:dev-main
```

```php
<?php

require 'vendor/autoload.php';

use GoogleMapsSdk\GoogleMapsClient;

$client = new GoogleMapsClient(); // or new GoogleMapsClient('mvk_live_...')
$result = $client->searchPlaces(query: 'coffee');
print_r($result);
```

### Ruby

```ruby
# Gemfile
gem "google_maps_sdk", git: "https://github.com/maviapi-sdks/google-maps-unofficial-sdk", branch: "main"
```

```ruby
require "google_maps_sdk"

client = GoogleMapsSdk::Client.new # or GoogleMapsSdk::Client.new(api_key: "mvk_live_...")
result = client.search_places(query: "coffee")
puts result
```

### Java

```xml
<!-- pom.xml: the JitPack repository, then the dependency -->
<repository>
  <id>jitpack.io</id>
  <url>https://jitpack.io</url>
</repository>

<dependency>
  <groupId>com.github.maviapi-sdks</groupId>
  <artifactId>google-maps-unofficial-sdk</artifactId>
  <version>main-SNAPSHOT</version>
</dependency>
```

The client is one file with no dependencies, so you can also copy [`GoogleMapsClient.java`](java/src/main/java/com/maviapi/googlemaps/GoogleMapsClient.java) into your project.

```java
import com.maviapi.googlemaps.GoogleMapsClient;
import java.util.Map;

public class Example {
    public static void main(String[] args) {
        GoogleMapsClient client = new GoogleMapsClient(); // or new GoogleMapsClient("mvk_live_...")
        String json = client.searchPlaces(Map.of("query", "coffee"));
        System.out.println(json);
    }
}
```

### C#

```bash
git clone https://github.com/maviapi-sdks/google-maps-unofficial-sdk
dotnet add reference google-maps-unofficial-sdk/csharp/GoogleMapsSdk.csproj
```

The client is one file with no dependencies, so you can also copy [`GoogleMapsClient.cs`](csharp/GoogleMapsClient.cs) into your project.

```csharp
using GoogleMapsSdk;

var client = new GoogleMapsClient(); // or new GoogleMapsClient("mvk_live_...")
var result = await client.SearchPlacesAsync(new Dictionary<string, object?> { ["query"] = "coffee" });
Console.WriteLine(result);
```

## Endpoints

| Endpoint | What it returns | Credits per call |
|---|---|---|
| [`GET /nearby_places`](#get-nearby_places) | Places of a given kind near a latitude/longitude, up to ~20 per page. | 5 |
| [`GET /place_details`](#get-place_details) | Full details of one Google Maps place, by place_id or feature_id. | 5 |
| [`GET /place_details_with_status`](#get-place_details_with_status) | Full details of one Google Maps place, as place_details plus its business status. | 5 |
| [`GET /search_places`](#get-search_places) | Google Maps places matching a text query (a name, a business type or both) around a location, up to ~20 per page. | 5 |
| [`GET /search_places_with_details`](#get-search_places_with_details) | Google Maps places matching a text query around a location, with full details of the top matches, in one call. | 5 |

Try each one in the browser on the [Google Maps API page](https://maviapi.com/apis/maps-google?utm_source=github&utm_medium=readme&utm_campaign=sdk-maps-google).

## Authentication

A client takes the key you give it. With none, it reads the `MAVIAPI_API_KEY` environment variable, and then uses the shared demo key (30 requests a minute and 300 a day per network). To get your own, [sign up](https://maviapi.com/sign-up?utm_source=github&utm_medium=readme&utm_campaign=sdk-maps-google) and create a key on the [keys page](https://maviapi.com/dashboard/keys). A successful request uses the credits its endpoint lists; a failed request is free. Plans are on the [pricing page](https://maviapi.com/pricing?utm_source=github&utm_medium=readme&utm_campaign=sdk-maps-google).

## Errors

A request the API answers with an error status raises an `ApiError` (in Go, returns an `*Error`) with the HTTP status, a machine-readable code and a message. In Java it carries the status and the response body.

| Status | Code | Meaning |
|---|---|---|
| 400 | `bad_request` | A parameter is missing or cannot be used (`bad_request`), or, with the `x-maviapi-strict: 1` request header, a query param the operation does not take was sent (`unknown_param`, with the names in `params`). |
| 401 | `missing_api_key` | No API key was sent, or the key is invalid or revoked (`missing_api_key`, `invalid_api_key`). |
| 402 | `credit_limit_reached` | The plan's credits for this period are used up. |
| 403 | `account_banned` | The account that owns the key is suspended. |
| 410 | `cursor_expired` | The stored copy of the list this cursor walks is gone. Start the list again without cursor. |
| 429 | `rate_limited` | Too many requests for this key (`rate_limited`), or too many at once for its plan (`concurrency_limited`). Wait the number of seconds in `Retry-After`. |
| 502 | `scrape_failed` | The source site could not be read this time. Retrying later usually works. |

## Endpoint reference

Base URL: `https://api.maviapi.com/v1/sites/maps-google`. API version 2026-12-02. The same contract is in [`openapi.json`](openapi.json).

### `GET /nearby_places`

Places of a given kind near a latitude/longitude, up to ~20 per page.

Each place has distance_m from the given point. Page with offset (20 per page). Fields Google does not give are null.

Each successful request uses 5 credits.

An answer is kept up to 6 hours and given again to the same request; `age` (or the `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or `max_age=0` to read the site now.

Methods: `nearby_places` (Python, Ruby) · `nearbyPlaces` (JavaScript/TypeScript, PHP, Java) · `NearbyPlaces` (Go) · `NearbyPlacesAsync` (C#)

Parameters:

- `lat` (number, optional): latitude of the point to search around (default Times Square, New York). Example: `40.758`.
- `lng` (number, optional): longitude of the point to search around. Example: `-73.9855`.
- `category` (string, optional): kind of place to look for, e.g. "restaurants", "coffee", "hotels", "pharmacy", "atm", "things to do", "gas station"; may also be a name such as "Starbucks". Example: `restaurants`.
- `radius_m` (number, optional): approximate radius in metres of the area searched around the point. Example: `1000`.
- `offset` (integer, optional): number of results to skip, for paging (20 per page: 0, 20, 40, ...). Example: `0`.
- `sort_by_distance` (boolean, optional): true to order results nearest first instead of Google's relevance order. Example: `false`.
- `hl` (string, optional): language code for the results, e.g. "en", "de". Example: `en`.
- `gl` (string, optional): country code for the results, e.g. "us", "gb". Example: `us`.
- `fields` (string, optional): Row fields to keep in a list answer, comma separated (at most 50). A dot reaches into an object, or into each object of an array (venue.city). A name no row has is a 400 that lists the fields a row has.
- `cursor` (string, optional): pagination.next_cursor of the previous page, sent with the same other params: the next page of the same stored copy of the list, so a walk never skips or repeats a row when the cache refreshes or the site reorders. A cursor for other params is 400 invalid_cursor; a copy that is gone is 410 cursor_expired (start again without cursor).
- `max_age` (integer, optional): Serve a stored answer only when it was read at most this many seconds ago (0 to 86400); older, the site is read again. Without it a stored answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is refresh=true. Any other value is 400 invalid_max_age.

<details>
<summary>Example response</summary>

```json
{
  "lat": 40.758,
  "lng": -73.9855,
  "category": "restaurants",
  "count": 20,
  "places": [
    {
      "name": "LOS TACOS No.1",
      "place_id": "ChIJ6WooklRYwokR3qd-J59t-k0",
      "feature_id": "0x89c2585492286ae9:0x4dfa6d9f277ea7de",
      "address": "229 W 43rd St, New York, NY 10036",
      "address_parts": [
        "229 W 43rd St"
      ],
      "lat": 40.7573976,
      "lng": -73.98746299999999,
      "categories": [
        "Taco restaurant"
      ],
      "rating": 4.8,
      "reviews_count": 16548,
      "price_level": null,
      "phone": null,
      "website": "https://www.lostacos1.com/location/los-tacos-times-square/",
      "description": "Small pit stop with standing tables serving authentic Mexican street food.",
      "hours": {
        "Friday": "11 AM–12 AM",
        "Saturday": "11 AM–12 AM",
        "Sunday": "11 AM–10 PM",
        "Monday": "11 AM–12 AM",
        "Tuesday": "11 AM–12 AM",
        "Wednesday": "11 AM–12 AM",
        "Thursday": "11 AM–3 PM"
      },
      "open_status": "Open · Closes 12 AM",
      "timezone": "America/New_York",
      "neighborhood": "New York, NY",
      "thumbnail": "https://lh3.googleusercontent.com/grass-cs/AABkmLeVaDEli-utf6Qx2Q8bLcWhpAOU1-NF_TXIxsn0sECrbyFhu5w_Rozs5aDJC1TnWp9eoYO1usteC0ugswUKJ04Gqh8NfOMKP_2oThbU0qXbCaZ63x93ZIrDWOZgacswSpjE58-z3w=w122-h92-k-no",
      "google_maps_url": "https://www.google.com/maps/place/?q=place_id:ChIJ6WooklRYwokR3qd-J59t-k0",
      "distance_m": 178
    }
  ],
  "pagination": {
    "count": null,
    "has_more": null,
    "next_cursor": null
  },
  "fetched_at": "2026-11-25T09:30:00.000Z",
  "age": 0
}
```

</details>

### `GET /place_details`

Full details of one Google Maps place, by place_id or feature_id.

Fields Google does not give are null.

Each successful request uses 5 credits.

An answer is kept up to 6 hours and given again to the same request; `age` (or the `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or `max_age=0` to read the site now.

Methods: `place_details` (Python, Ruby) · `placeDetails` (JavaScript/TypeScript, PHP, Java) · `PlaceDetails` (Go) · `PlaceDetailsAsync` (C#)

Parameters:

- `place_id` (string, optional): Google place ID (e.g. "ChIJ32WYJnsbdkgR1FckbQTtMk8"), as returned in `place_id` by search_places / nearby_places. Example: `ChIJ32WYJnsbdkgR1FckbQTtMk8`.
- `feature_id` (string, optional): Google Maps feature ID (e.g. "0x48761b7b269865df:0x4f32ed046d2457d4"), as returned in `feature_id`; when given it is used instead of place_id and the call is faster.
- `hl` (string, optional): language code for the results, e.g. "en", "de". Example: `en`.
- `gl` (string, optional): country code for the results, e.g. "us", "gb". Example: `us`.
- `max_age` (integer, optional): Serve a stored answer only when it was read at most this many seconds ago (0 to 86400); older, the site is read again. Without it a stored answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is refresh=true. Any other value is 400 invalid_max_age.

<details>
<summary>Example response</summary>

```json
{
  "name": "Archetype Coffee",
  "place_id": "ChIJ32WYJnsbdkgR1FckbQTtMk8",
  "feature_id": "0x48761b7b269865df:0x4f32ed046d2457d4",
  "address": "31 Riding House St, London W1W 7DY, United Kingdom",
  "address_parts": [
    "31 Riding House St"
  ],
  "lat": 51.518557699999995,
  "lng": -0.1409618,
  "categories": [
    "Coffee shop"
  ],
  "rating": 4.9,
  "reviews_count": 425,
  "price_level": null,
  "phone": null,
  "website": null,
  "description": null,
  "hours": {
    "Friday": "8:30 AM–4 PM",
    "Saturday": "10 AM–4 PM",
    "Sunday": "10 AM–4 PM",
    "Monday": "8 AM–4 PM",
    "Tuesday": "8 AM–4 PM",
    "Wednesday": "8 AM–4 PM",
    "Thursday": "8 AM–4 PM"
  },
  "open_status": "Closed · Opens 10 AM Sat",
  "timezone": "Europe/London",
  "neighborhood": "London, United Kingdom",
  "thumbnail": "https://streetviewpixels-pa.googleapis.com/v1/thumbnail?panoid=CzgYGp88bui_e_sMbowjMQ&cb_client=search.gws-prod.grass&w=211&h=120&yaw=359.82324&pitch=6.136107&thumbfov=100",
  "google_maps_url": "https://www.google.com/maps/place/?q=place_id:ChIJ32WYJnsbdkgR1FckbQTtMk8",
  "owner_description": "Archetype is a vibrant community coffee shop in Fitzrovia, situated between Regent's Park and Oxford Street.\n\nThe small seating area is reserved for conversation and rest. No laptops are allowed.",
  "attributes": {
    "Accessibility": [
      {
        "name": "Assistive hearing loop",
        "available": false
      }
    ]
  },
  "review_snippets": [
    {
      "text": "Just a small place with a few seats so a cosy vibe.",
      "rating": 5
    }
  ],
  "review_topics": [
    {
      "topic": "friendly barista",
      "mentions": 38
    }
  ],
  "photos": [
    "https://lh3.googleusercontent.com/grass-cs/AABkmLf9SVfaD87ncR5wrtMj_-zeY1UKGrJ6RCGnxVxl4CzRB0Oqum350gW_xVHbBVPQPzRep2YOEqbqLxsyLnGMZGqbfD8PiTmH_1EMXCpE5A0pJQAWGzhxdR_h3rK3rIjECErWvWD6=w1024-h768-k-no"
  ],
  "fetched_at": "2026-11-25T09:30:00.000Z",
  "age": 0
}
```

</details>

### `GET /place_details_with_status`

Full details of one Google Maps place, as place_details plus its business status.

business_status is "OPERATIONAL", "CLOSED_PERMANENTLY" or "CLOSED_TEMPORARILY" (null only when Google shows no status). Other fields Google does not give are null.

Each successful request uses 5 credits.

An answer is kept up to 6 hours and given again to the same request; `age` (or the `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or `max_age=0` to read the site now.

Methods: `place_details_with_status` (Python, Ruby) · `placeDetailsWithStatus` (JavaScript/TypeScript, PHP, Java) · `PlaceDetailsWithStatus` (Go) · `PlaceDetailsWithStatusAsync` (C#)

Parameters:

- `place_id` (string, optional): Google place ID (e.g. "ChIJ32WYJnsbdkgR1FckbQTtMk8"), as returned in `place_id` by search_places / nearby_places. Example: `ChIJ32WYJnsbdkgR1FckbQTtMk8`.
- `feature_id` (string, optional): Google Maps feature ID (e.g. "0x47c6098d7d832a0f:0x9d8f878939adfa9f"), as returned in `feature_id`; when given it is used instead of place_id and the call is faster.
- `hl` (string, optional): language code for the results, e.g. "en", "de". Example: `en`.
- `gl` (string, optional): country code for the results, e.g. "us", "gb". Example: `us`.
- `max_age` (integer, optional): Serve a stored answer only when it was read at most this many seconds ago (0 to 86400); older, the site is read again. Without it a stored answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is refresh=true. Any other value is 400 invalid_max_age.

<details>
<summary>Example response</summary>

```json
{
  "name": "Archetype Coffee",
  "place_id": "ChIJ32WYJnsbdkgR1FckbQTtMk8",
  "feature_id": "0x48761b7b269865df:0x4f32ed046d2457d4",
  "address": "31 Riding House St, London W1W 7DY, United Kingdom",
  "address_parts": [
    "31 Riding House St"
  ],
  "lat": 51.518557699999995,
  "lng": -0.1409618,
  "categories": [
    "Coffee shop"
  ],
  "rating": 4.9,
  "reviews_count": 425,
  "price_level": null,
  "phone": null,
  "website": null,
  "description": null,
  "hours": {
    "Friday": "8:30 AM–4 PM",
    "Saturday": "10 AM–4 PM",
    "Sunday": "10 AM–4 PM",
    "Monday": "8 AM–4 PM",
    "Tuesday": "8 AM–4 PM",
    "Wednesday": "8 AM–4 PM",
    "Thursday": "8 AM–4 PM"
  },
  "open_status": "Closed · Opens 10 AM Sat",
  "timezone": "Europe/London",
  "neighborhood": "London, United Kingdom",
  "thumbnail": "https://streetviewpixels-pa.googleapis.com/v1/thumbnail?panoid=CzgYGp88bui_e_sMbowjMQ&cb_client=search.gws-prod.grass&w=211&h=120&yaw=359.82324&pitch=6.136107&thumbfov=100",
  "google_maps_url": "https://www.google.com/maps/place/?q=place_id:ChIJ32WYJnsbdkgR1FckbQTtMk8",
  "owner_description": "Archetype is a vibrant community coffee shop in Fitzrovia, situated between Regent's Park and Oxford Street.\n\nThe small seating area is reserved for conversation and rest. No laptops are allowed.",
  "attributes": {
    "Accessibility": [
      {
        "name": "Assistive hearing loop",
        "available": false
      }
    ]
  },
  "review_snippets": [
    {
      "text": "Just a small place with a few seats so a cosy vibe.",
      "rating": 5
    }
  ],
  "review_topics": [
    {
      "topic": "friendly barista",
      "mentions": 38
    }
  ],
  "photos": [
    "https://lh3.googleusercontent.com/grass-cs/AABkmLf9SVfaD87ncR5wrtMj_-zeY1UKGrJ6RCGnxVxl4CzRB0Oqum350gW_xVHbBVPQPzRep2YOEqbqLxsyLnGMZGqbfD8PiTmH_1EMXCpE5A0pJQAWGzhxdR_h3rK3rIjECErWvWD6=w1024-h768-k-no"
  ],
  "business_status": "OPERATIONAL",
  "fetched_at": "2026-11-25T09:30:00.000Z",
  "age": 0
}
```

</details>

### `GET /search_places`

Google Maps places matching a text query (a name, a business type or both) around a location, up to ~20 per page.

Page with offset (20 per page). Fields Google does not give are null.

Each successful request uses 5 credits.

An answer is kept up to 6 hours and given again to the same request; `age` (or the `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or `max_age=0` to read the site now.

Methods: `search_places` (Python, Ruby) · `searchPlaces` (JavaScript/TypeScript, PHP, Java) · `SearchPlaces` (Go) · `SearchPlacesAsync` (C#)

Parameters:

- `query` (string, optional): what to search for; may contain a place name, a category, or an address/city. Example: `coffee`.
- `lat` (number, optional): latitude of the map centre used to bias results (default central London). Example: `51.5072`.
- `lng` (number, optional): longitude of the map centre used to bias results. Example: `-0.1276`.
- `radius_m` (number, optional): approximate search area radius in metres around lat/lng. Example: `5000`.
- `offset` (integer, optional): number of results to skip, for paging (20 per page: 0, 20, 40, ...). Example: `0`.
- `hl` (string, optional): language code for the results, e.g. "en", "de". Example: `en`.
- `gl` (string, optional): country code for the results, e.g. "us", "gb". Example: `us`.
- `fields` (string, optional): Row fields to keep in a list answer, comma separated (at most 50). A dot reaches into an object, or into each object of an array (venue.city). A name no row has is a 400 that lists the fields a row has.
- `cursor` (string, optional): pagination.next_cursor of the previous page, sent with the same other params: the next page of the same stored copy of the list, so a walk never skips or repeats a row when the cache refreshes or the site reorders. A cursor for other params is 400 invalid_cursor; a copy that is gone is 410 cursor_expired (start again without cursor).
- `max_age` (integer, optional): Serve a stored answer only when it was read at most this many seconds ago (0 to 86400); older, the site is read again. Without it a stored answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is refresh=true. Any other value is 400 invalid_max_age.

<details>
<summary>Example response</summary>

```json
{
  "query": "coffee",
  "count": 20,
  "places": [
    {
      "name": "Archetype Coffee",
      "place_id": "ChIJ32WYJnsbdkgR1FckbQTtMk8",
      "feature_id": "0x48761b7b269865df:0x4f32ed046d2457d4",
      "address": "31 Riding House St, London W1W 7DY, United Kingdom",
      "address_parts": [
        "31 Riding House St"
      ],
      "lat": 51.518557699999995,
      "lng": -0.1409618,
      "categories": [
        "Coffee shop"
      ],
      "rating": 4.9,
      "reviews_count": 425,
      "price_level": null,
      "phone": null,
      "website": null,
      "description": null,
      "hours": {
        "Friday": "8:30 AM–4 PM",
        "Saturday": "10 AM–4 PM",
        "Sunday": "10 AM–4 PM",
        "Monday": "8 AM–4 PM",
        "Tuesday": "8 AM–4 PM",
        "Wednesday": "8 AM–4 PM",
        "Thursday": "8 AM–4 PM"
      },
      "open_status": "Closed · Opens 10 AM Sat",
      "timezone": "Europe/London",
      "neighborhood": "London, United Kingdom",
      "thumbnail": "https://lh3.googleusercontent.com/grass-cs/AABkmLdTXy00y2JYJaNoIyu5GUCxrVjA7NjlpnQgPY5QfJy02o1fOe6k_u3Mv2QHsStBIW-XO7L7To8JjHxaPgPOIUZSFnqiBgakCOwr9KR43JKXmAMV8ef7_gJn57xyXi9hZzvBvwV78Q=w80-h106-k-no",
      "google_maps_url": "https://www.google.com/maps/place/?q=place_id:ChIJ32WYJnsbdkgR1FckbQTtMk8"
    }
  ],
  "pagination": {
    "count": null,
    "has_more": null,
    "next_cursor": null
  },
  "fetched_at": "2026-11-25T09:30:00.000Z",
  "age": 0
}
```

</details>

### `GET /search_places_with_details`

Google Maps places matching a text query around a location, with full details of the top matches, in one call.

Returns the same query, count and places as search_places, plus details for each of the first details_limit places (same order), exactly what place_details_v2 returns for it.

Each successful request uses 5 credits.

An answer is kept up to 6 hours and given again to the same request; `age` (or the `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or `max_age=0` to read the site now.

Methods: `search_places_with_details` (Python, Ruby) · `searchPlacesWithDetails` (JavaScript/TypeScript, PHP, Java) · `SearchPlacesWithDetails` (Go) · `SearchPlacesWithDetailsAsync` (C#)

Parameters:

- `query` (string, optional): what to search for; may contain a place name, a category, or an address/city. Example: `coffee`.
- `lat` (number, optional): latitude of the map centre used to bias results (default central London). Example: `51.5072`.
- `lng` (number, optional): longitude of the map centre used to bias results. Example: `-0.1276`.
- `radius_m` (number, optional): approximate search area radius in metres around lat/lng. Example: `5000`.
- `offset` (integer, optional): number of results to skip, for paging (20 per page: 0, 20, 40, ...). Example: `0`.
- `details_limit` (integer, optional): how many of the returned places (from the first) to give full details for, 0 to 5. Example: `1`.
- `hl` (string, optional): language code for the results, e.g. "en", "de". Example: `en`.
- `gl` (string, optional): country code for the results, e.g. "us", "gb". Example: `us`.
- `max_age` (integer, optional): Serve a stored answer only when it was read at most this many seconds ago (0 to 86400); older, the site is read again. Without it a stored answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is refresh=true. Any other value is 400 invalid_max_age.

<details>
<summary>Example response</summary>

```json
{
  "query": "coffee",
  "count": 20,
  "places": [
    {
      "name": "Archetype Coffee",
      "place_id": "ChIJ32WYJnsbdkgR1FckbQTtMk8",
      "feature_id": "0x48761b7b269865df:0x4f32ed046d2457d4",
      "address": "31 Riding House St, London W1W 7DY, United Kingdom",
      "address_parts": [
        "31 Riding House St"
      ],
      "lat": 51.518557699999995,
      "lng": -0.1409618,
      "categories": [
        "Coffee shop"
      ],
      "rating": 4.9,
      "reviews_count": 427,
      "price_level": null,
      "phone": null,
      "website": null,
      "description": null,
      "hours": {
        "Monday": "8 AM–4 PM",
        "Tuesday": "8 AM–4 PM",
        "Wednesday": "8 AM–4 PM",
        "Thursday": "8 AM–4 PM",
        "Friday": "8 AM–4 PM",
        "Saturday": "10 AM–4 PM",
        "Sunday": "10 AM–4 PM"
      },
      "open_status": "Closed · Opens 8 AM",
      "timezone": "Europe/London",
      "neighborhood": "London, United Kingdom",
      "thumbnail": "https://lh3.googleusercontent.com/grass-cs/AABkmLcDpf7hLzMJi3z2eOABP9ffzgU_UhhDFE_Ke4OuXtLLg7bL2fJ3pn4s1JYMBKQrFV4oEmYp44_kP5QoGCJbMsYmLht8LhkAZa-JMJdjEqjUz3-M08hV_vMCZe48Om8z9Lcf0oOQFw=w80-h106-k-no",
      "google_maps_url": "https://www.google.com/maps/place/?q=place_id:ChIJ32WYJnsbdkgR1FckbQTtMk8"
    }
  ],
  "details": [
    {
      "name": "Archetype Coffee",
      "place_id": "ChIJ32WYJnsbdkgR1FckbQTtMk8",
      "feature_id": "0x48761b7b269865df:0x4f32ed046d2457d4",
      "address": "31 Riding House St, London W1W 7DY, United Kingdom",
      "address_parts": [
        "31 Riding House St"
      ],
      "lat": 51.518557699999995,
      "lng": -0.1409618,
      "categories": [
        "Coffee shop"
      ],
      "rating": 4.9,
      "reviews_count": 427,
      "price_level": null,
      "phone": null,
      "website": null,
      "description": null,
      "hours": {
        "Monday": "8 AM–4 PM",
        "Tuesday": "8 AM–4 PM",
        "Wednesday": "8 AM–4 PM",
        "Thursday": "8 AM–4 PM",
        "Friday": "8 AM–4 PM",
        "Saturday": "10 AM–4 PM",
        "Sunday": "10 AM–4 PM"
      },
      "open_status": "Closed · Opens 8 AM",
      "timezone": "Europe/London",
      "neighborhood": "London, United Kingdom",
      "thumbnail": "https://streetviewpixels-pa.googleapis.com/v1/thumbnail?panoid=CzgYGp88bui_e_sMbowjMQ&cb_client=search.gws-prod.grass&w=211&h=120&yaw=359.82324&pitch=6.136107&thumbfov=100",
      "google_maps_url": "https://www.google.com/maps/place/?q=place_id:ChIJ32WYJnsbdkgR1FckbQTtMk8",
      "owner_description": "Archetype is a vibrant community coffee shop in Fitzrovia, situated between Regent's Park and Oxford Street.\n\nThe small seating area is reserved for conversation and rest. No laptops are allowed.",
      "attributes": {
        "Accessibility": [
          {
            "name": "Assistive hearing loop",
            "available": false
          }
        ]
      },
      "review_snippets": [
        {
          "text": "Just a small place with a few seats so a cosy vibe.",
          "rating": 5
        }
      ],
      "review_topics": [
        {
          "topic": "friendly barista",
          "mentions": 38
        }
      ],
      "photos": [
        "https://lh3.googleusercontent.com/grass-cs/AABkmLfnFCQ3-zDfVZJQoQ17vyli06uX1ojkwAZLZnggLXI-kFHOGgId0kxvkUjSzvOOUw7nZFqZAOtukjsf4NSOAzTibnEmUFAh0XCNZWm1Zyr2PjSYCNhVUws92CcgNk1kQtPdTmmx=w1024-h768-k-no"
      ],
      "business_status": "OPERATIONAL"
    }
  ],
  "fetched_at": "2026-11-25T09:30:00.000Z",
  "age": 0
}
```

</details>

## More

- [Google Maps API page](https://maviapi.com/apis/maps-google?utm_source=github&utm_medium=readme&utm_campaign=sdk-maps-google): live examples and the changelog.
- [OpenAPI document](https://api.maviapi.com/v1/apis/maps-google/openapi.json) and [Postman collection](https://api.maviapi.com/v1/apis/maps-google/postman.json).
- [maviapi MCP server](https://maviapi.com/docs#mcp): the same API as tools for Claude, Cursor and other AI agents.
- [All maviapi APIs](https://maviapi.com/apis?utm_source=github&utm_medium=readme&utm_campaign=sdk-maps-google). Need a website that is not there? [Ask for it](https://maviapi.com/?utm_source=github&utm_medium=readme&utm_campaign=sdk-maps-google) and get an API for it.

Other unofficial SDKs: [A101](https://github.com/maviapi-sdks/a101-unofficial-sdk) · [Airbnb](https://github.com/maviapi-sdks/airbnb-unofficial-sdk) · [Amazon Türkiye](https://github.com/maviapi-sdks/amazon-tr-unofficial-sdk) · [Booking.com](https://github.com/maviapi-sdks/booking-unofficial-sdk) · [Brave Search](https://github.com/maviapi-sdks/search-brave-unofficial-sdk) · [Bubilet](https://github.com/maviapi-sdks/bubilet-unofficial-sdk) · [FlightList](https://github.com/maviapi-sdks/flightlist-unofficial-sdk) · [GetYourGuide](https://github.com/maviapi-sdks/getyourguide-unofficial-sdk) · [Google Search](https://github.com/maviapi-sdks/google-search-unofficial-sdk) · [Hepsiburada](https://github.com/maviapi-sdks/hepsiburada-unofficial-sdk) · [Instagram](https://github.com/maviapi-sdks/instagram-unofficial-sdk) · [Kiwi.com](https://github.com/maviapi-sdks/kiwi-unofficial-sdk) · [Madrid Cultural Agenda](https://github.com/maviapi-sdks/madrid-cultural-agenda-unofficial-sdk) · [MarineTraffic](https://github.com/maviapi-sdks/marinetraffic-unofficial-sdk) · [Speedtest](https://github.com/maviapi-sdks/speedtest-unofficial-sdk) · [Trainline](https://github.com/maviapi-sdks/trainline-unofficial-sdk) · [Trendyol](https://github.com/maviapi-sdks/trendyol-unofficial-sdk) · [Tripadvisor](https://github.com/maviapi-sdks/tripadvisor-unofficial-sdk) · [Yemeksepeti](https://github.com/maviapi-sdks/yemeksepeti-unofficial-sdk) · [YouTube](https://github.com/maviapi-sdks/youtube-unofficial-sdk)

## License

MIT. See [LICENSE](LICENSE).
