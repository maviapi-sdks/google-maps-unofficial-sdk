// Unofficial Google Maps API client for .NET.
// Not affiliated with Google Maps. Endpoint reference: https://maviapi.com/apis/maps-google

using System.Globalization;
using System.Net.Http.Headers;
using System.Text.Json;

namespace GoogleMapsSdk;

/// <summary>An error status answered by the API.</summary>
public class ApiError : Exception
{
    public int Status { get; }
    public string Code { get; }

    public ApiError(int status, string code, string message) : base($"{status} {code}: {message}")
    {
        Status = status;
        Code = code;
    }
}

public class GoogleMapsClient
{
    public const string DemoKey = "mvk_test_playground_5f3c1a8d";

    private readonly string _apiKey;
    private readonly string _baseUrl;
    private readonly HttpClient _http;

    /// <summary>
    /// With no apiKey it uses the MAVIAPI_API_KEY environment variable, then the
    /// shared demo key.
    /// </summary>
    public GoogleMapsClient(string? apiKey = null, string? baseUrl = null, HttpClient? http = null)
    {
        _apiKey = First(apiKey, Environment.GetEnvironmentVariable("MAVIAPI_API_KEY"), DemoKey);
        var root = First(baseUrl, Environment.GetEnvironmentVariable("MAVIAPI_BASE_URL"), "https://api.maviapi.com");
        _baseUrl = root.TrimEnd('/') + "/v1/sites/maps-google";
        _http = http ?? new HttpClient { Timeout = TimeSpan.FromSeconds(120) };
    }

    // Places of a given kind near a latitude/longitude, up to ~20 per page.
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
    //   lat (number): latitude of the point to search around (default Times Square, New
    //     York)
    //   lng (number): longitude of the point to search around
    //   category (string): kind of place to look for, e.g. "restaurants", "coffee",
    //     "hotels", "pharmacy", "atm", "things to do", "gas station"; may also be a name
    //     such as "Starbucks"
    //   radius_m (number): approximate radius in metres of the area searched around the
    //     point
    //   offset (integer): number of results to skip, for paging (20 per page: 0, 20, 40,
    //     ...)
    //   sort_by_distance (boolean): true to order results nearest first instead of
    //     Google's relevance order
    //   hl (string): language code for the results, e.g. "en", "de"
    //   gl (string): country code for the results, e.g. "us", "gb"
    //   fields (string): Row fields to keep in a list answer, comma separated (at most
    //     50). A dot reaches into an object, or into each object of an array (venue.city).
    //     A name no row has is a 400 that lists the fields a row has
    //   cursor (string): pagination.next_cursor of the previous page, sent with the same
    //     other params: the next page of the same stored copy of the list, so a walk never
    //     skips or repeats a row when the cache refreshes or the site reorders. A cursor
    //     for other params is 400 invalid_cursor; a copy that is gone is 410
    //     cursor_expired (start again without cursor)
    //   max_age (integer): Serve a stored answer only when it was read at most this many
    //     seconds ago (0 to 86400); older, the site is read again. Without it a stored
    //     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
    //     refresh=true. Any other value is 400 invalid_max_age
    public Task<JsonElement> NearbyPlacesAsync(IDictionary<string, object?> parameters, CancellationToken cancellationToken = default) =>
        GetAsync("/nearby_places", parameters, cancellationToken);

    // Full details of one Google Maps place, by place_id or feature_id.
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
    //   place_id (string): Google place ID (e.g. "ChIJ32WYJnsbdkgR1FckbQTtMk8"), as
    //     returned in `place_id` by search_places / nearby_places
    //   feature_id (string): Google Maps feature ID (e.g.
    //     "0x48761b7b269865df:0x4f32ed046d2457d4"), as returned in `feature_id`; when
    //     given it is used instead of place_id and the call is faster
    //   hl (string): language code for the results, e.g. "en", "de"
    //   gl (string): country code for the results, e.g. "us", "gb"
    //   max_age (integer): Serve a stored answer only when it was read at most this many
    //     seconds ago (0 to 86400); older, the site is read again. Without it a stored
    //     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
    //     refresh=true. Any other value is 400 invalid_max_age
    public Task<JsonElement> PlaceDetailsAsync(IDictionary<string, object?> parameters, CancellationToken cancellationToken = default) =>
        GetAsync("/place_details", parameters, cancellationToken);

    // Full details of one Google Maps place, as place_details plus its business status.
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
    //   place_id (string): Google place ID (e.g. "ChIJ32WYJnsbdkgR1FckbQTtMk8"), as
    //     returned in `place_id` by search_places / nearby_places
    //   feature_id (string): Google Maps feature ID (e.g.
    //     "0x47c6098d7d832a0f:0x9d8f878939adfa9f"), as returned in `feature_id`; when
    //     given it is used instead of place_id and the call is faster
    //   hl (string): language code for the results, e.g. "en", "de"
    //   gl (string): country code for the results, e.g. "us", "gb"
    //   max_age (integer): Serve a stored answer only when it was read at most this many
    //     seconds ago (0 to 86400); older, the site is read again. Without it a stored
    //     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
    //     refresh=true. Any other value is 400 invalid_max_age
    public Task<JsonElement> PlaceDetailsWithStatusAsync(IDictionary<string, object?> parameters, CancellationToken cancellationToken = default) =>
        GetAsync("/place_details_with_status", parameters, cancellationToken);

    // Google Maps places matching a text query (a name, a business type or both) around a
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
    //   query (string): what to search for; may contain a place name, a category, or an
    //     address/city
    //   lat (number): latitude of the map centre used to bias results (default central
    //     London)
    //   lng (number): longitude of the map centre used to bias results
    //   radius_m (number): approximate search area radius in metres around lat/lng
    //   offset (integer): number of results to skip, for paging (20 per page: 0, 20, 40,
    //     ...)
    //   hl (string): language code for the results, e.g. "en", "de"
    //   gl (string): country code for the results, e.g. "us", "gb"
    //   fields (string): Row fields to keep in a list answer, comma separated (at most
    //     50). A dot reaches into an object, or into each object of an array (venue.city).
    //     A name no row has is a 400 that lists the fields a row has
    //   cursor (string): pagination.next_cursor of the previous page, sent with the same
    //     other params: the next page of the same stored copy of the list, so a walk never
    //     skips or repeats a row when the cache refreshes or the site reorders. A cursor
    //     for other params is 400 invalid_cursor; a copy that is gone is 410
    //     cursor_expired (start again without cursor)
    //   max_age (integer): Serve a stored answer only when it was read at most this many
    //     seconds ago (0 to 86400); older, the site is read again. Without it a stored
    //     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
    //     refresh=true. Any other value is 400 invalid_max_age
    public Task<JsonElement> SearchPlacesAsync(IDictionary<string, object?> parameters, CancellationToken cancellationToken = default) =>
        GetAsync("/search_places", parameters, cancellationToken);

    // Google Maps places matching a text query around a location, with full details of the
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
    //   query (string): what to search for; may contain a place name, a category, or an
    //     address/city
    //   lat (number): latitude of the map centre used to bias results (default central
    //     London)
    //   lng (number): longitude of the map centre used to bias results
    //   radius_m (number): approximate search area radius in metres around lat/lng
    //   offset (integer): number of results to skip, for paging (20 per page: 0, 20, 40,
    //     ...)
    //   details_limit (integer): how many of the returned places (from the first) to
    //     give full details for, 0 to 5
    //   hl (string): language code for the results, e.g. "en", "de"
    //   gl (string): country code for the results, e.g. "us", "gb"
    //   max_age (integer): Serve a stored answer only when it was read at most this many
    //     seconds ago (0 to 86400); older, the site is read again. Without it a stored
    //     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
    //     refresh=true. Any other value is 400 invalid_max_age
    public Task<JsonElement> SearchPlacesWithDetailsAsync(IDictionary<string, object?> parameters, CancellationToken cancellationToken = default) =>
        GetAsync("/search_places_with_details", parameters, cancellationToken);

    private static string First(params string?[] values) => values.First(value => !string.IsNullOrEmpty(value))!;

    private async Task<JsonElement> GetAsync(string path, IDictionary<string, object?> parameters, CancellationToken cancellationToken, params string[] required)
    {
        foreach (var name in required)
        {
            if (!parameters.TryGetValue(name, out var given) || given is null)
            {
                throw new ArgumentException($"Missing required parameter: {name}");
            }
        }
        var query = new List<string>();
        foreach (var (name, value) in parameters)
        {
            if (value is null)
            {
                continue;
            }
            var text = value switch
            {
                bool flag => flag ? "true" : "false",
                IFormattable number => number.ToString(null, CultureInfo.InvariantCulture),
                _ => value.ToString() ?? "",
            };
            var token = "{" + name + "}";
            if (path.Contains(token))
            {
                path = path.Replace(token, Uri.EscapeDataString(text));
            }
            else
            {
                query.Add(Uri.EscapeDataString(name) + "=" + Uri.EscapeDataString(text));
            }
        }
        var url = _baseUrl + path + (query.Count > 0 ? "?" + string.Join("&", query) : "");
        using var request = new HttpRequestMessage(HttpMethod.Get, url);
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", _apiKey);
        request.Headers.Accept.ParseAdd("application/json");
        request.Headers.UserAgent.ParseAdd("google-maps-unofficial-sdk/0.1.0 (csharp)");
        using var response = await _http.SendAsync(request, cancellationToken);
        var body = await response.Content.ReadAsStringAsync(cancellationToken);
        JsonElement? data = null;
        try
        {
            using var document = JsonDocument.Parse(body);
            data = document.RootElement.Clone();
        }
        catch (JsonException)
        {
        }
        if (response.IsSuccessStatusCode && data is JsonElement result)
        {
            return result;
        }
        string Field(string name, string fallback) =>
            data is { ValueKind: JsonValueKind.Object } detail && detail.TryGetProperty(name, out var field) && field.ValueKind == JsonValueKind.String
                ? field.GetString()!
                : fallback;
        throw new ApiError((int)response.StatusCode, Field("error", "http_error"), Field("message", body.Length > 200 ? body[..200] : body));
    }
}
