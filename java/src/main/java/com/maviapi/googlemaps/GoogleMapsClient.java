// Unofficial Google Maps API client for Java 11+.
// Not affiliated with Google Maps. Endpoint reference: https://maviapi.com/apis/maps-google

package com.maviapi.googlemaps;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Map;

/** Google Maps API client. Every method returns the response body: a JSON document. */
public class GoogleMapsClient {
    public static final String DEMO_KEY = "mvk_test_playground_5f3c1a8d";

    /** An error status answered by the API. Its body is a JSON object with "error" and "message". */
    public static class ApiError extends RuntimeException {
        private final int status;
        private final String body;

        public ApiError(int status, String body) {
            super(status + ": " + body);
            this.status = status;
            this.body = body;
        }

        public int getStatus() {
            return status;
        }

        public String getBody() {
            return body;
        }
    }

    private final String apiKey;
    private final String baseUrl;
    private final HttpClient http = HttpClient.newHttpClient();

    /** Uses the MAVIAPI_API_KEY environment variable, then the shared demo key. */
    public GoogleMapsClient() {
        this(null, null);
    }

    public GoogleMapsClient(String apiKey) {
        this(apiKey, null);
    }

    public GoogleMapsClient(String apiKey, String baseUrl) {
        this.apiKey = first(apiKey, System.getenv("MAVIAPI_API_KEY"), DEMO_KEY);
        String root = first(baseUrl, System.getenv("MAVIAPI_BASE_URL"), "https://api.maviapi.com");
        while (root.endsWith("/")) {
            root = root.substring(0, root.length() - 1);
        }
        this.baseUrl = root + "/v1/sites/maps-google";
    }

    /**
     * Places of a given kind near a latitude/longitude, up to ~20 per page.
     *
     * Each place has distance_m from the given point. Page with offset (20 per page).
     * Fields Google does not give are null.
     *
     * Each successful request uses 5 credits.
     *
     * An answer is kept up to 6 hours and given again to the same request; `age` (or the
     * `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
     * `max_age=0` to read the site now.
     *
     * Parameters:
     *   lat (number): latitude of the point to search around (default Times Square, New
     *     York)
     *   lng (number): longitude of the point to search around
     *   category (string): kind of place to look for, e.g. "restaurants", "coffee",
     *     "hotels", "pharmacy", "atm", "things to do", "gas station"; may also be a name
     *     such as "Starbucks"
     *   radius_m (number): approximate radius in metres of the area searched around the
     *     point
     *   offset (integer): number of results to skip, for paging (20 per page: 0, 20, 40,
     *     ...)
     *   sort_by_distance (boolean): true to order results nearest first instead of
     *     Google's relevance order
     *   hl (string): language code for the results, e.g. "en", "de"
     *   gl (string): country code for the results, e.g. "us", "gb"
     *   fields (string): Row fields to keep in a list answer, comma separated (at most
     *     50). A dot reaches into an object, or into each object of an array (venue.city).
     *     A name no row has is a 400 that lists the fields a row has
     *   cursor (string): pagination.next_cursor of the previous page, sent with the same
     *     other params: the next page of the same stored copy of the list, so a walk never
     *     skips or repeats a row when the cache refreshes or the site reorders. A cursor
     *     for other params is 400 invalid_cursor; a copy that is gone is 410
     *     cursor_expired (start again without cursor)
     *   max_age (integer): Serve a stored answer only when it was read at most this many
     *     seconds ago (0 to 86400); older, the site is read again. Without it a stored
     *     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
     *     refresh=true. Any other value is 400 invalid_max_age
     */
    public String nearbyPlaces(Map<String, Object> params) {
        return get("/nearby_places", params);
    }

    /**
     * Full details of one Google Maps place, by place_id or feature_id.
     *
     * Fields Google does not give are null.
     *
     * Each successful request uses 5 credits.
     *
     * An answer is kept up to 6 hours and given again to the same request; `age` (or the
     * `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
     * `max_age=0` to read the site now.
     *
     * Parameters:
     *   place_id (string): Google place ID (e.g. "ChIJ32WYJnsbdkgR1FckbQTtMk8"), as
     *     returned in `place_id` by search_places / nearby_places
     *   feature_id (string): Google Maps feature ID (e.g.
     *     "0x48761b7b269865df:0x4f32ed046d2457d4"), as returned in `feature_id`; when
     *     given it is used instead of place_id and the call is faster
     *   hl (string): language code for the results, e.g. "en", "de"
     *   gl (string): country code for the results, e.g. "us", "gb"
     *   max_age (integer): Serve a stored answer only when it was read at most this many
     *     seconds ago (0 to 86400); older, the site is read again. Without it a stored
     *     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
     *     refresh=true. Any other value is 400 invalid_max_age
     */
    public String placeDetails(Map<String, Object> params) {
        return get("/place_details", params);
    }

    /**
     * Full details of one Google Maps place, as place_details plus its business status.
     *
     * business_status is "OPERATIONAL", "CLOSED_PERMANENTLY" or "CLOSED_TEMPORARILY" (null
     * only when Google shows no status). Other fields Google does not give are null.
     *
     * Each successful request uses 5 credits.
     *
     * An answer is kept up to 6 hours and given again to the same request; `age` (or the
     * `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
     * `max_age=0` to read the site now.
     *
     * Parameters:
     *   place_id (string): Google place ID (e.g. "ChIJ32WYJnsbdkgR1FckbQTtMk8"), as
     *     returned in `place_id` by search_places / nearby_places
     *   feature_id (string): Google Maps feature ID (e.g.
     *     "0x47c6098d7d832a0f:0x9d8f878939adfa9f"), as returned in `feature_id`; when
     *     given it is used instead of place_id and the call is faster
     *   hl (string): language code for the results, e.g. "en", "de"
     *   gl (string): country code for the results, e.g. "us", "gb"
     *   max_age (integer): Serve a stored answer only when it was read at most this many
     *     seconds ago (0 to 86400); older, the site is read again. Without it a stored
     *     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
     *     refresh=true. Any other value is 400 invalid_max_age
     */
    public String placeDetailsWithStatus(Map<String, Object> params) {
        return get("/place_details_with_status", params);
    }

    /**
     * Google Maps places matching a text query (a name, a business type or both) around a
     * location, up to ~20 per page.
     *
     * Page with offset (20 per page). Fields Google does not give are null.
     *
     * Each successful request uses 5 credits.
     *
     * An answer is kept up to 6 hours and given again to the same request; `age` (or the
     * `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
     * `max_age=0` to read the site now.
     *
     * Parameters:
     *   query (string): what to search for; may contain a place name, a category, or an
     *     address/city
     *   lat (number): latitude of the map centre used to bias results (default central
     *     London)
     *   lng (number): longitude of the map centre used to bias results
     *   radius_m (number): approximate search area radius in metres around lat/lng
     *   offset (integer): number of results to skip, for paging (20 per page: 0, 20, 40,
     *     ...)
     *   hl (string): language code for the results, e.g. "en", "de"
     *   gl (string): country code for the results, e.g. "us", "gb"
     *   fields (string): Row fields to keep in a list answer, comma separated (at most
     *     50). A dot reaches into an object, or into each object of an array (venue.city).
     *     A name no row has is a 400 that lists the fields a row has
     *   cursor (string): pagination.next_cursor of the previous page, sent with the same
     *     other params: the next page of the same stored copy of the list, so a walk never
     *     skips or repeats a row when the cache refreshes or the site reorders. A cursor
     *     for other params is 400 invalid_cursor; a copy that is gone is 410
     *     cursor_expired (start again without cursor)
     *   max_age (integer): Serve a stored answer only when it was read at most this many
     *     seconds ago (0 to 86400); older, the site is read again. Without it a stored
     *     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
     *     refresh=true. Any other value is 400 invalid_max_age
     */
    public String searchPlaces(Map<String, Object> params) {
        return get("/search_places", params);
    }

    /**
     * Google Maps places matching a text query around a location, with full details of the
     * top matches, in one call.
     *
     * Returns the same query, count and places as search_places, plus details for each of
     * the first details_limit places (same order), exactly what place_details_v2 returns
     * for it.
     *
     * Each successful request uses 5 credits.
     *
     * An answer is kept up to 6 hours and given again to the same request; `age` (or the
     * `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
     * `max_age=0` to read the site now.
     *
     * Parameters:
     *   query (string): what to search for; may contain a place name, a category, or an
     *     address/city
     *   lat (number): latitude of the map centre used to bias results (default central
     *     London)
     *   lng (number): longitude of the map centre used to bias results
     *   radius_m (number): approximate search area radius in metres around lat/lng
     *   offset (integer): number of results to skip, for paging (20 per page: 0, 20, 40,
     *     ...)
     *   details_limit (integer): how many of the returned places (from the first) to
     *     give full details for, 0 to 5
     *   hl (string): language code for the results, e.g. "en", "de"
     *   gl (string): country code for the results, e.g. "us", "gb"
     *   max_age (integer): Serve a stored answer only when it was read at most this many
     *     seconds ago (0 to 86400); older, the site is read again. Without it a stored
     *     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
     *     refresh=true. Any other value is 400 invalid_max_age
     */
    public String searchPlacesWithDetails(Map<String, Object> params) {
        return get("/search_places_with_details", params);
    }

    private static String first(String... values) {
        for (String value : values) {
            if (value != null && !value.isEmpty()) {
                return value;
            }
        }
        return "";
    }

    private String get(String path, Map<String, Object> params, String... required) {
        for (String name : required) {
            if (params.get(name) == null) {
                throw new IllegalArgumentException("Missing required parameter: " + name);
            }
        }
        StringBuilder query = new StringBuilder();
        for (Map.Entry<String, Object> entry : params.entrySet()) {
            if (entry.getValue() == null) {
                continue;
            }
            String token = "{" + entry.getKey() + "}";
            String text = URLEncoder.encode(String.valueOf(entry.getValue()), StandardCharsets.UTF_8);
            if (path.contains(token)) {
                path = path.replace(token, text.replace("+", "%20"));
            } else {
                query.append(query.length() == 0 ? "?" : "&")
                    .append(URLEncoder.encode(entry.getKey(), StandardCharsets.UTF_8))
                    .append("=")
                    .append(text);
            }
        }
        HttpRequest request = HttpRequest.newBuilder(URI.create(baseUrl + path + query))
            .timeout(Duration.ofSeconds(120))
            .header("Authorization", "Bearer " + apiKey)
            .header("Accept", "application/json")
            .header("User-Agent", "google-maps-unofficial-sdk/0.1.0 (java)")
            .GET()
            .build();
        try {
            HttpResponse<String> response = http.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() >= 400) {
                throw new ApiError(response.statusCode(), response.body());
            }
            return response.body();
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException(e);
        }
    }
}
