export declare const DEMO_KEY: string;

export interface ClientOptions {
  /** Your maviapi API key. Default: the MAVIAPI_API_KEY environment variable, then the shared demo key. */
  apiKey?: string;
  baseUrl?: string;
  /** Milliseconds. Default 120000. */
  timeout?: number;
  fetch?: typeof fetch;
}

/** An error status answered by the API. */
export declare class ApiError extends Error {
  status: number;
  code: string;
  constructor(status: number, code: string, message: string);
}

export interface NearbyPlacesParams {
  /**
   * latitude of the point to search around (default Times Square, New York)
   */
  "lat"?: number;
  /**
   * longitude of the point to search around
   */
  "lng"?: number;
  /**
   * kind of place to look for, e.g. "restaurants", "coffee", "hotels", "pharmacy",
   * "atm", "things to do", "gas station"; may also be a name such as "Starbucks"
   */
  "category"?: string;
  /**
   * approximate radius in metres of the area searched around the point
   */
  "radius_m"?: number;
  /**
   * number of results to skip, for paging (20 per page: 0, 20, 40, ...)
   */
  "offset"?: number;
  /**
   * true to order results nearest first instead of Google's relevance order
   */
  "sort_by_distance"?: boolean;
  /**
   * language code for the results, e.g. "en", "de"
   */
  "hl"?: string;
  /**
   * country code for the results, e.g. "us", "gb"
   */
  "gl"?: string;
  /**
   * Row fields to keep in a list answer, comma separated (at most 50). A dot reaches
   * into an object, or into each object of an array (venue.city). A name no row has is a
   * 400 that lists the fields a row has
   */
  "fields"?: string;
  /**
   * pagination.next_cursor of the previous page, sent with the same other params: the
   * next page of the same stored copy of the list, so a walk never skips or repeats a
   * row when the cache refreshes or the site reorders. A cursor for other params is 400
   * invalid_cursor; a copy that is gone is 410 cursor_expired (start again without
   * cursor)
   */
  "cursor"?: string;
  /**
   * Serve a stored answer only when it was read at most this many seconds ago (0 to
   * 86400); older, the site is read again. Without it a stored answer is served up to
   * the operation's x-maviapi-stored-for seconds old. 0 is refresh=true. Any other value
   * is 400 invalid_max_age
   */
  "max_age"?: number;
}

export interface PlaceDetailsParams {
  /**
   * Google place ID (e.g. "ChIJ32WYJnsbdkgR1FckbQTtMk8"), as returned in `place_id` by
   * search_places / nearby_places
   */
  "place_id"?: string;
  /**
   * Google Maps feature ID (e.g. "0x48761b7b269865df:0x4f32ed046d2457d4"), as returned
   * in `feature_id`; when given it is used instead of place_id and the call is faster
   */
  "feature_id"?: string;
  /**
   * language code for the results, e.g. "en", "de"
   */
  "hl"?: string;
  /**
   * country code for the results, e.g. "us", "gb"
   */
  "gl"?: string;
  /**
   * Serve a stored answer only when it was read at most this many seconds ago (0 to
   * 86400); older, the site is read again. Without it a stored answer is served up to
   * the operation's x-maviapi-stored-for seconds old. 0 is refresh=true. Any other value
   * is 400 invalid_max_age
   */
  "max_age"?: number;
}

export interface PlaceDetailsWithStatusParams {
  /**
   * Google place ID (e.g. "ChIJ32WYJnsbdkgR1FckbQTtMk8"), as returned in `place_id` by
   * search_places / nearby_places
   */
  "place_id"?: string;
  /**
   * Google Maps feature ID (e.g. "0x47c6098d7d832a0f:0x9d8f878939adfa9f"), as returned
   * in `feature_id`; when given it is used instead of place_id and the call is faster
   */
  "feature_id"?: string;
  /**
   * language code for the results, e.g. "en", "de"
   */
  "hl"?: string;
  /**
   * country code for the results, e.g. "us", "gb"
   */
  "gl"?: string;
  /**
   * Serve a stored answer only when it was read at most this many seconds ago (0 to
   * 86400); older, the site is read again. Without it a stored answer is served up to
   * the operation's x-maviapi-stored-for seconds old. 0 is refresh=true. Any other value
   * is 400 invalid_max_age
   */
  "max_age"?: number;
}

export interface SearchPlacesParams {
  /**
   * what to search for; may contain a place name, a category, or an address/city
   */
  "query"?: string;
  /**
   * latitude of the map centre used to bias results (default central London)
   */
  "lat"?: number;
  /**
   * longitude of the map centre used to bias results
   */
  "lng"?: number;
  /**
   * approximate search area radius in metres around lat/lng
   */
  "radius_m"?: number;
  /**
   * number of results to skip, for paging (20 per page: 0, 20, 40, ...)
   */
  "offset"?: number;
  /**
   * language code for the results, e.g. "en", "de"
   */
  "hl"?: string;
  /**
   * country code for the results, e.g. "us", "gb"
   */
  "gl"?: string;
  /**
   * Row fields to keep in a list answer, comma separated (at most 50). A dot reaches
   * into an object, or into each object of an array (venue.city). A name no row has is a
   * 400 that lists the fields a row has
   */
  "fields"?: string;
  /**
   * pagination.next_cursor of the previous page, sent with the same other params: the
   * next page of the same stored copy of the list, so a walk never skips or repeats a
   * row when the cache refreshes or the site reorders. A cursor for other params is 400
   * invalid_cursor; a copy that is gone is 410 cursor_expired (start again without
   * cursor)
   */
  "cursor"?: string;
  /**
   * Serve a stored answer only when it was read at most this many seconds ago (0 to
   * 86400); older, the site is read again. Without it a stored answer is served up to
   * the operation's x-maviapi-stored-for seconds old. 0 is refresh=true. Any other value
   * is 400 invalid_max_age
   */
  "max_age"?: number;
}

export interface SearchPlacesWithDetailsParams {
  /**
   * what to search for; may contain a place name, a category, or an address/city
   */
  "query"?: string;
  /**
   * latitude of the map centre used to bias results (default central London)
   */
  "lat"?: number;
  /**
   * longitude of the map centre used to bias results
   */
  "lng"?: number;
  /**
   * approximate search area radius in metres around lat/lng
   */
  "radius_m"?: number;
  /**
   * number of results to skip, for paging (20 per page: 0, 20, 40, ...)
   */
  "offset"?: number;
  /**
   * how many of the returned places (from the first) to give full details for, 0 to 5
   */
  "details_limit"?: number;
  /**
   * language code for the results, e.g. "en", "de"
   */
  "hl"?: string;
  /**
   * country code for the results, e.g. "us", "gb"
   */
  "gl"?: string;
  /**
   * Serve a stored answer only when it was read at most this many seconds ago (0 to
   * 86400); older, the site is read again. Without it a stored answer is served up to
   * the operation's x-maviapi-stored-for seconds old. 0 is refresh=true. Any other value
   * is 400 invalid_max_age
   */
  "max_age"?: number;
}

export declare class GoogleMapsClient {
  constructor(options?: ClientOptions);
  request(path: string, params?: Record<string, unknown>, required?: string[]): Promise<Record<string, any>>;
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
  nearbyPlaces(params?: NearbyPlacesParams): Promise<Record<string, any>>;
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
  placeDetails(params?: PlaceDetailsParams): Promise<Record<string, any>>;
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
  placeDetailsWithStatus(params?: PlaceDetailsWithStatusParams): Promise<Record<string, any>>;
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
  searchPlaces(params?: SearchPlacesParams): Promise<Record<string, any>>;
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
  searchPlacesWithDetails(params?: SearchPlacesWithDetailsParams): Promise<Record<string, any>>;
}
