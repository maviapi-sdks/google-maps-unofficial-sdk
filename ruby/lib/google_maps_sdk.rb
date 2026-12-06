# frozen_string_literal: true

# Unofficial Google Maps API client for Ruby.
# Not affiliated with Google Maps. Endpoint reference: https://maviapi.com/apis/maps-google

require "json"
require "net/http"
require "uri"

module GoogleMapsSdk
  VERSION = "0.1.0"
  DEMO_KEY = "mvk_test_playground_5f3c1a8d"

  # An error status answered by the API.
  class ApiError < StandardError
    attr_reader :status, :code

    def initialize(status, code, message)
      super("#{status} #{code}: #{message}")
      @status = status
      @code = code
    end
  end

  class Client
    # With no api_key it uses the MAVIAPI_API_KEY environment variable, then the
    # shared demo key.
    def initialize(api_key: nil, base_url: nil, timeout: 120)
      given = ->(*values) { values.find { |value| value && !value.empty? } }
      @api_key = given.call(api_key, ENV["MAVIAPI_API_KEY"], DEMO_KEY)
      root = given.call(base_url, ENV["MAVIAPI_BASE_URL"], "https://api.maviapi.com")
      @base_url = root.sub(%r{/+\z}, "") + "/v1/sites/maps-google"
      @timeout = timeout
    end

    # Places of a given kind near a latitude/longitude, up to ~20 per page.
    #
    # Each place has distance_m from the given point. Page with offset (20 per page).
    # Fields Google does not give are null.
    #
    # Each successful request uses 5 credits.
    #
    # An answer is kept up to 6 hours and given again to the same request; `age` (or the
    # `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
    # `max_age=0` to read the site now.
    #
    # Parameters:
    #   lat (number): latitude of the point to search around (default Times Square, New
    #     York)
    #   lng (number): longitude of the point to search around
    #   category (string): kind of place to look for, e.g. "restaurants", "coffee",
    #     "hotels", "pharmacy", "atm", "things to do", "gas station"; may also be a name
    #     such as "Starbucks"
    #   radius_m (number): approximate radius in metres of the area searched around the
    #     point
    #   offset (integer): number of results to skip, for paging (20 per page: 0, 20, 40,
    #     ...)
    #   sort_by_distance (boolean): true to order results nearest first instead of
    #     Google's relevance order
    #   hl (string): language code for the results, e.g. "en", "de"
    #   gl (string): country code for the results, e.g. "us", "gb"
    #   fields (string): Row fields to keep in a list answer, comma separated (at most
    #     50). A dot reaches into an object, or into each object of an array (venue.city).
    #     A name no row has is a 400 that lists the fields a row has
    #   cursor (string): pagination.next_cursor of the previous page, sent with the same
    #     other params: the next page of the same stored copy of the list, so a walk never
    #     skips or repeats a row when the cache refreshes or the site reorders. A cursor
    #     for other params is 400 invalid_cursor; a copy that is gone is 410
    #     cursor_expired (start again without cursor)
    #   max_age (integer): Serve a stored answer only when it was read at most this many
    #     seconds ago (0 to 86400); older, the site is read again. Without it a stored
    #     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
    #     refresh=true. Any other value is 400 invalid_max_age
    def nearby_places(**params)
      get("/nearby_places", params, %w[])
    end

    # Full details of one Google Maps place, by place_id or feature_id.
    #
    # Fields Google does not give are null.
    #
    # Each successful request uses 5 credits.
    #
    # An answer is kept up to 6 hours and given again to the same request; `age` (or the
    # `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
    # `max_age=0` to read the site now.
    #
    # Parameters:
    #   place_id (string): Google place ID (e.g. "ChIJ32WYJnsbdkgR1FckbQTtMk8"), as
    #     returned in `place_id` by search_places / nearby_places
    #   feature_id (string): Google Maps feature ID (e.g.
    #     "0x48761b7b269865df:0x4f32ed046d2457d4"), as returned in `feature_id`; when
    #     given it is used instead of place_id and the call is faster
    #   hl (string): language code for the results, e.g. "en", "de"
    #   gl (string): country code for the results, e.g. "us", "gb"
    #   max_age (integer): Serve a stored answer only when it was read at most this many
    #     seconds ago (0 to 86400); older, the site is read again. Without it a stored
    #     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
    #     refresh=true. Any other value is 400 invalid_max_age
    def place_details(**params)
      get("/place_details", params, %w[])
    end

    # Full details of one Google Maps place, as place_details plus its business status.
    #
    # business_status is "OPERATIONAL", "CLOSED_PERMANENTLY" or "CLOSED_TEMPORARILY" (null
    # only when Google shows no status). Other fields Google does not give are null.
    #
    # Each successful request uses 5 credits.
    #
    # An answer is kept up to 6 hours and given again to the same request; `age` (or the
    # `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
    # `max_age=0` to read the site now.
    #
    # Parameters:
    #   place_id (string): Google place ID (e.g. "ChIJ32WYJnsbdkgR1FckbQTtMk8"), as
    #     returned in `place_id` by search_places / nearby_places
    #   feature_id (string): Google Maps feature ID (e.g.
    #     "0x47c6098d7d832a0f:0x9d8f878939adfa9f"), as returned in `feature_id`; when
    #     given it is used instead of place_id and the call is faster
    #   hl (string): language code for the results, e.g. "en", "de"
    #   gl (string): country code for the results, e.g. "us", "gb"
    #   max_age (integer): Serve a stored answer only when it was read at most this many
    #     seconds ago (0 to 86400); older, the site is read again. Without it a stored
    #     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
    #     refresh=true. Any other value is 400 invalid_max_age
    def place_details_with_status(**params)
      get("/place_details_with_status", params, %w[])
    end

    # Google Maps places matching a text query (a name, a business type or both) around a
    # location, up to ~20 per page.
    #
    # Page with offset (20 per page). Fields Google does not give are null.
    #
    # Each successful request uses 5 credits.
    #
    # An answer is kept up to 6 hours and given again to the same request; `age` (or the
    # `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
    # `max_age=0` to read the site now.
    #
    # Parameters:
    #   query (string): what to search for; may contain a place name, a category, or an
    #     address/city
    #   lat (number): latitude of the map centre used to bias results (default central
    #     London)
    #   lng (number): longitude of the map centre used to bias results
    #   radius_m (number): approximate search area radius in metres around lat/lng
    #   offset (integer): number of results to skip, for paging (20 per page: 0, 20, 40,
    #     ...)
    #   hl (string): language code for the results, e.g. "en", "de"
    #   gl (string): country code for the results, e.g. "us", "gb"
    #   fields (string): Row fields to keep in a list answer, comma separated (at most
    #     50). A dot reaches into an object, or into each object of an array (venue.city).
    #     A name no row has is a 400 that lists the fields a row has
    #   cursor (string): pagination.next_cursor of the previous page, sent with the same
    #     other params: the next page of the same stored copy of the list, so a walk never
    #     skips or repeats a row when the cache refreshes or the site reorders. A cursor
    #     for other params is 400 invalid_cursor; a copy that is gone is 410
    #     cursor_expired (start again without cursor)
    #   max_age (integer): Serve a stored answer only when it was read at most this many
    #     seconds ago (0 to 86400); older, the site is read again. Without it a stored
    #     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
    #     refresh=true. Any other value is 400 invalid_max_age
    def search_places(**params)
      get("/search_places", params, %w[])
    end

    # Google Maps places matching a text query around a location, with full details of the
    # top matches, in one call.
    #
    # Returns the same query, count and places as search_places, plus details for each of
    # the first details_limit places (same order), exactly what place_details_v2 returns
    # for it.
    #
    # Each successful request uses 5 credits.
    #
    # An answer is kept up to 6 hours and given again to the same request; `age` (or the
    # `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
    # `max_age=0` to read the site now.
    #
    # Parameters:
    #   query (string): what to search for; may contain a place name, a category, or an
    #     address/city
    #   lat (number): latitude of the map centre used to bias results (default central
    #     London)
    #   lng (number): longitude of the map centre used to bias results
    #   radius_m (number): approximate search area radius in metres around lat/lng
    #   offset (integer): number of results to skip, for paging (20 per page: 0, 20, 40,
    #     ...)
    #   details_limit (integer): how many of the returned places (from the first) to
    #     give full details for, 0 to 5
    #   hl (string): language code for the results, e.g. "en", "de"
    #   gl (string): country code for the results, e.g. "us", "gb"
    #   max_age (integer): Serve a stored answer only when it was read at most this many
    #     seconds ago (0 to 86400); older, the site is read again. Without it a stored
    #     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
    #     refresh=true. Any other value is 400 invalid_max_age
    def search_places_with_details(**params)
      get("/search_places_with_details", params, %w[])
    end

    private

    def get(path, params, required)
      params = params.transform_keys(&:to_s)
      missing = required.find { |name| params[name].nil? }
      raise ArgumentError, "missing required parameter: #{missing}" if missing

      query = {}
      params.each do |name, value|
        next if value.nil?

        token = "{#{name}}"
        if path.include?(token)
          path = path.sub(token, URI.encode_www_form_component(value.to_s).gsub("+", "%20"))
        else
          query[name] = value.to_s
        end
      end
      uri = URI(@base_url + path)
      uri.query = URI.encode_www_form(query) unless query.empty?
      request = Net::HTTP::Get.new(uri)
      request["Authorization"] = "Bearer #{@api_key}"
      request["Accept"] = "application/json"
      request["User-Agent"] = "google-maps-unofficial-sdk/0.1.0 (ruby)"
      response = Net::HTTP.start(uri.hostname, uri.port, use_ssl: uri.scheme == "https", read_timeout: @timeout) do |http|
        http.request(request)
      end
      data = begin
        JSON.parse(response.body.to_s)
      rescue JSON::ParserError
        nil
      end
      return data if response.is_a?(Net::HTTPSuccess)

      detail = data.is_a?(Hash) ? data : {}
      raise ApiError.new(response.code.to_i, detail["error"] || "http_error", detail["message"] || response.body.to_s[0, 200])
    end
  end
end
