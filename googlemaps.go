// Package googlemaps is an unofficial Google Maps API client.
//
// Places from Google Maps as JSON: search places by keyword and area, find nearby
// places by category, and fetch the details of one place.
//
// Not affiliated with Google Maps. Endpoint reference: https://maviapi.com/apis/maps-google
package googlemaps

import (
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"os"
	"strings"
	"time"
)

const (
	Version = "0.1.0"
	// DemoKey is the shared demo key a client uses when it is given no key.
	DemoKey = "mvk_test_playground_5f3c1a8d"
)

// Params are an endpoint's parameters by name. Those named in the endpoint's
// path go there, the rest in the query string.
type Params map[string]any

// Error is an error status answered by the API.
type Error struct {
	Status  int
	Code    string
	Message string
}

func (e *Error) Error() string { return fmt.Sprintf("%d %s: %s", e.Status, e.Code, e.Message) }

// Client calls the Google Maps API. Its fields may be changed after New.
type Client struct {
	APIKey     string
	BaseURL    string
	HTTPClient *http.Client
}

// New returns a client. With an empty apiKey it uses the MAVIAPI_API_KEY
// environment variable, then the shared demo key.
func New(apiKey string) *Client {
	if apiKey == "" {
		apiKey = os.Getenv("MAVIAPI_API_KEY")
	}
	if apiKey == "" {
		apiKey = DemoKey
	}
	root := os.Getenv("MAVIAPI_BASE_URL")
	if root == "" {
		root = "https://api.maviapi.com"
	}
	return &Client{
		APIKey:     apiKey,
		BaseURL:    strings.TrimRight(root, "/") + "/v1/sites/maps-google",
		HTTPClient: &http.Client{Timeout: 120 * time.Second},
	}
}

// NearbyPlaces: Places of a given kind near a latitude/longitude, up to ~20 per page.
//
// Each place has distance_m from the given point. Page with offset (20 per page).
// Fields Google does not give are null.
//
// Each successful request uses 5 credits.
//
// An answer is kept up to 6 hours and given again to the same request; `age` (or the
// `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
// `max_age=0` to read the site now.
//
// Parameters:
//
//   - lat (number): latitude of the point to search around (default Times Square, New
//     York)
//   - lng (number): longitude of the point to search around
//   - category (string): kind of place to look for, e.g. "restaurants", "coffee",
//     "hotels", "pharmacy", "atm", "things to do", "gas station"; may also be a name
//     such as "Starbucks"
//   - radius_m (number): approximate radius in metres of the area searched around the
//     point
//   - offset (integer): number of results to skip, for paging (20 per page: 0, 20, 40,
//     ...)
//   - sort_by_distance (boolean): true to order results nearest first instead of
//     Google's relevance order
//   - hl (string): language code for the results, e.g. "en", "de"
//   - gl (string): country code for the results, e.g. "us", "gb"
//   - fields (string): Row fields to keep in a list answer, comma separated (at most
//     50). A dot reaches into an object, or into each object of an array (venue.city).
//     A name no row has is a 400 that lists the fields a row has
//   - cursor (string): pagination.next_cursor of the previous page, sent with the same
//     other params: the next page of the same stored copy of the list, so a walk never
//     skips or repeats a row when the cache refreshes or the site reorders. A cursor
//     for other params is 400 invalid_cursor; a copy that is gone is 410
//     cursor_expired (start again without cursor)
//   - max_age (integer): Serve a stored answer only when it was read at most this many
//     seconds ago (0 to 86400); older, the site is read again. Without it a stored
//     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
//     refresh=true. Any other value is 400 invalid_max_age
func (c *Client) NearbyPlaces(ctx context.Context, params Params) (json.RawMessage, error) {
	return c.get(ctx, "/nearby_places", params)
}

// PlaceDetails: Full details of one Google Maps place, by place_id or feature_id.
//
// Fields Google does not give are null.
//
// Each successful request uses 5 credits.
//
// An answer is kept up to 6 hours and given again to the same request; `age` (or the
// `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
// `max_age=0` to read the site now.
//
// Parameters:
//
//   - place_id (string): Google place ID (e.g. "ChIJ32WYJnsbdkgR1FckbQTtMk8"), as
//     returned in `place_id` by search_places / nearby_places
//   - feature_id (string): Google Maps feature ID (e.g.
//     "0x48761b7b269865df:0x4f32ed046d2457d4"), as returned in `feature_id`; when
//     given it is used instead of place_id and the call is faster
//   - hl (string): language code for the results, e.g. "en", "de"
//   - gl (string): country code for the results, e.g. "us", "gb"
//   - max_age (integer): Serve a stored answer only when it was read at most this many
//     seconds ago (0 to 86400); older, the site is read again. Without it a stored
//     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
//     refresh=true. Any other value is 400 invalid_max_age
func (c *Client) PlaceDetails(ctx context.Context, params Params) (json.RawMessage, error) {
	return c.get(ctx, "/place_details", params)
}

// PlaceDetailsWithStatus: Full details of one Google Maps place, as place_details plus its business status.
//
// business_status is "OPERATIONAL", "CLOSED_PERMANENTLY" or "CLOSED_TEMPORARILY" (null
// only when Google shows no status). Other fields Google does not give are null.
//
// Each successful request uses 5 credits.
//
// An answer is kept up to 6 hours and given again to the same request; `age` (or the
// `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
// `max_age=0` to read the site now.
//
// Parameters:
//
//   - place_id (string): Google place ID (e.g. "ChIJ32WYJnsbdkgR1FckbQTtMk8"), as
//     returned in `place_id` by search_places / nearby_places
//   - feature_id (string): Google Maps feature ID (e.g.
//     "0x47c6098d7d832a0f:0x9d8f878939adfa9f"), as returned in `feature_id`; when
//     given it is used instead of place_id and the call is faster
//   - hl (string): language code for the results, e.g. "en", "de"
//   - gl (string): country code for the results, e.g. "us", "gb"
//   - max_age (integer): Serve a stored answer only when it was read at most this many
//     seconds ago (0 to 86400); older, the site is read again. Without it a stored
//     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
//     refresh=true. Any other value is 400 invalid_max_age
func (c *Client) PlaceDetailsWithStatus(ctx context.Context, params Params) (json.RawMessage, error) {
	return c.get(ctx, "/place_details_with_status", params)
}

// SearchPlaces: Google Maps places matching a text query (a name, a business type or both) around a
// location, up to ~20 per page.
//
// Page with offset (20 per page). Fields Google does not give are null.
//
// Each successful request uses 5 credits.
//
// An answer is kept up to 6 hours and given again to the same request; `age` (or the
// `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
// `max_age=0` to read the site now.
//
// Parameters:
//
//   - query (string): what to search for; may contain a place name, a category, or an
//     address/city
//   - lat (number): latitude of the map centre used to bias results (default central
//     London)
//   - lng (number): longitude of the map centre used to bias results
//   - radius_m (number): approximate search area radius in metres around lat/lng
//   - offset (integer): number of results to skip, for paging (20 per page: 0, 20, 40,
//     ...)
//   - hl (string): language code for the results, e.g. "en", "de"
//   - gl (string): country code for the results, e.g. "us", "gb"
//   - fields (string): Row fields to keep in a list answer, comma separated (at most
//     50). A dot reaches into an object, or into each object of an array (venue.city).
//     A name no row has is a 400 that lists the fields a row has
//   - cursor (string): pagination.next_cursor of the previous page, sent with the same
//     other params: the next page of the same stored copy of the list, so a walk never
//     skips or repeats a row when the cache refreshes or the site reorders. A cursor
//     for other params is 400 invalid_cursor; a copy that is gone is 410
//     cursor_expired (start again without cursor)
//   - max_age (integer): Serve a stored answer only when it was read at most this many
//     seconds ago (0 to 86400); older, the site is read again. Without it a stored
//     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
//     refresh=true. Any other value is 400 invalid_max_age
func (c *Client) SearchPlaces(ctx context.Context, params Params) (json.RawMessage, error) {
	return c.get(ctx, "/search_places", params)
}

// SearchPlacesWithDetails: Google Maps places matching a text query around a location, with full details of the
// top matches, in one call.
//
// Returns the same query, count and places as search_places, plus details for each of
// the first details_limit places (same order), exactly what place_details_v2 returns
// for it.
//
// Each successful request uses 5 credits.
//
// An answer is kept up to 6 hours and given again to the same request; `age` (or the
// `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
// `max_age=0` to read the site now.
//
// Parameters:
//
//   - query (string): what to search for; may contain a place name, a category, or an
//     address/city
//   - lat (number): latitude of the map centre used to bias results (default central
//     London)
//   - lng (number): longitude of the map centre used to bias results
//   - radius_m (number): approximate search area radius in metres around lat/lng
//   - offset (integer): number of results to skip, for paging (20 per page: 0, 20, 40,
//     ...)
//   - details_limit (integer): how many of the returned places (from the first) to
//     give full details for, 0 to 5
//   - hl (string): language code for the results, e.g. "en", "de"
//   - gl (string): country code for the results, e.g. "us", "gb"
//   - max_age (integer): Serve a stored answer only when it was read at most this many
//     seconds ago (0 to 86400); older, the site is read again. Without it a stored
//     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
//     refresh=true. Any other value is 400 invalid_max_age
func (c *Client) SearchPlacesWithDetails(ctx context.Context, params Params) (json.RawMessage, error) {
	return c.get(ctx, "/search_places_with_details", params)
}

func (c *Client) get(ctx context.Context, path string, params Params, required ...string) (json.RawMessage, error) {
	for _, name := range required {
		if params[name] == nil {
			return nil, fmt.Errorf("missing required parameter: %s", name)
		}
	}
	query := url.Values{}
	for name, value := range params {
		if value == nil {
			continue
		}
		text := fmt.Sprint(value)
		if token := "{" + name + "}"; strings.Contains(path, token) {
			path = strings.ReplaceAll(path, token, url.PathEscape(text))
		} else {
			query.Set(name, text)
		}
	}
	target := c.BaseURL + path
	if len(query) > 0 {
		target += "?" + query.Encode()
	}
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, target, nil)
	if err != nil {
		return nil, err
	}
	req.Header.Set("Authorization", "Bearer "+c.APIKey)
	req.Header.Set("Accept", "application/json")
	req.Header.Set("User-Agent", "google-maps-unofficial-sdk/0.1.0 (go)")
	res, err := c.HTTPClient.Do(req)
	if err != nil {
		return nil, err
	}
	defer res.Body.Close()
	body, err := io.ReadAll(res.Body)
	if err != nil {
		return nil, err
	}
	if res.StatusCode >= 400 {
		failure := &Error{Status: res.StatusCode, Code: "http_error", Message: string(body)}
		var detail struct{ Error, Message string }
		if json.Unmarshal(body, &detail) == nil && detail.Error != "" {
			failure.Code, failure.Message = detail.Error, detail.Message
		}
		return nil, failure
	}
	return body, nil
}
