"""Unofficial Google Maps API client for Python.

Places from Google Maps as JSON: search places by keyword and area, find nearby places by category, and fetch the details of one place.

Not affiliated with Google Maps. Endpoint reference: https://maviapi.com/apis/maps-google
"""

from __future__ import annotations

import json
import os
import urllib.error
import urllib.parse
import urllib.request
from typing import Any, Dict, Optional

__version__ = "0.1.0"
__all__ = ["GoogleMapsClient", "ApiError", "DEMO_KEY"]

DEMO_KEY = "mvk_test_playground_5f3c1a8d"


class ApiError(Exception):
    """An error status answered by the API."""

    def __init__(self, status: int, code: str, message: str) -> None:
        super().__init__(f"{status} {code}: {message}")
        self.status = status
        self.code = code
        self.message = message


class GoogleMapsClient:
    """Google Maps API client.

    With no api_key it uses the MAVIAPI_API_KEY environment variable, then the
    shared demo key.
    """

    def __init__(
        self,
        api_key: Optional[str] = None,
        *,
        base_url: Optional[str] = None,
        timeout: float = 120.0,
    ) -> None:
        self.api_key = api_key or os.environ.get("MAVIAPI_API_KEY") or DEMO_KEY
        root = base_url or os.environ.get("MAVIAPI_BASE_URL") or "https://api.maviapi.com"
        self.base_url = root.rstrip("/") + "/v1/sites/maps-google"
        self.timeout = timeout

    def nearby_places(self, *, lat: Optional[float] = None, lng: Optional[float] = None, category: Optional[str] = None, radius_m: Optional[float] = None, offset: Optional[int] = None, sort_by_distance: Optional[bool] = None, hl: Optional[str] = None, gl: Optional[str] = None, fields: Optional[str] = None, cursor: Optional[str] = None, max_age: Optional[int] = None) -> Dict[str, Any]:
        """
        Places of a given kind near a latitude/longitude, up to ~20 per page.

        Each place has distance_m from the given point. Page with offset (20 per page).
        Fields Google does not give are null.

        Each successful request uses 5 credits.

        An answer is kept up to 6 hours and given again to the same request; `age` (or the
        `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
        `max_age=0` to read the site now.

        Parameters:
          lat (number): latitude of the point to search around (default Times Square, New
            York)
          lng (number): longitude of the point to search around
          category (string): kind of place to look for, e.g. "restaurants", "coffee",
            "hotels", "pharmacy", "atm", "things to do", "gas station"; may also be a name
            such as "Starbucks"
          radius_m (number): approximate radius in metres of the area searched around the
            point
          offset (integer): number of results to skip, for paging (20 per page: 0, 20, 40,
            ...)
          sort_by_distance (boolean): true to order results nearest first instead of
            Google's relevance order
          hl (string): language code for the results, e.g. "en", "de"
          gl (string): country code for the results, e.g. "us", "gb"
          fields (string): Row fields to keep in a list answer, comma separated (at most
            50). A dot reaches into an object, or into each object of an array (venue.city).
            A name no row has is a 400 that lists the fields a row has
          cursor (string): pagination.next_cursor of the previous page, sent with the same
            other params: the next page of the same stored copy of the list, so a walk never
            skips or repeats a row when the cache refreshes or the site reorders. A cursor
            for other params is 400 invalid_cursor; a copy that is gone is 410
            cursor_expired (start again without cursor)
          max_age (integer): Serve a stored answer only when it was read at most this many
            seconds ago (0 to 86400); older, the site is read again. Without it a stored
            answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
            refresh=true. Any other value is 400 invalid_max_age
        """
        return self._get("/nearby_places", {"lat": lat, "lng": lng, "category": category, "radius_m": radius_m, "offset": offset, "sort_by_distance": sort_by_distance, "hl": hl, "gl": gl, "fields": fields, "cursor": cursor, "max_age": max_age})

    def place_details(self, *, place_id: Optional[str] = None, feature_id: Optional[str] = None, hl: Optional[str] = None, gl: Optional[str] = None, max_age: Optional[int] = None) -> Dict[str, Any]:
        """
        Full details of one Google Maps place, by place_id or feature_id.

        Fields Google does not give are null.

        Each successful request uses 5 credits.

        An answer is kept up to 6 hours and given again to the same request; `age` (or the
        `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
        `max_age=0` to read the site now.

        Parameters:
          place_id (string): Google place ID (e.g. "ChIJ32WYJnsbdkgR1FckbQTtMk8"), as
            returned in `place_id` by search_places / nearby_places
          feature_id (string): Google Maps feature ID (e.g.
            "0x48761b7b269865df:0x4f32ed046d2457d4"), as returned in `feature_id`; when
            given it is used instead of place_id and the call is faster
          hl (string): language code for the results, e.g. "en", "de"
          gl (string): country code for the results, e.g. "us", "gb"
          max_age (integer): Serve a stored answer only when it was read at most this many
            seconds ago (0 to 86400); older, the site is read again. Without it a stored
            answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
            refresh=true. Any other value is 400 invalid_max_age
        """
        return self._get("/place_details", {"place_id": place_id, "feature_id": feature_id, "hl": hl, "gl": gl, "max_age": max_age})

    def place_details_with_status(self, *, place_id: Optional[str] = None, feature_id: Optional[str] = None, hl: Optional[str] = None, gl: Optional[str] = None, max_age: Optional[int] = None) -> Dict[str, Any]:
        """
        Full details of one Google Maps place, as place_details plus its business status.

        business_status is "OPERATIONAL", "CLOSED_PERMANENTLY" or "CLOSED_TEMPORARILY" (null
        only when Google shows no status). Other fields Google does not give are null.

        Each successful request uses 5 credits.

        An answer is kept up to 6 hours and given again to the same request; `age` (or the
        `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
        `max_age=0` to read the site now.

        Parameters:
          place_id (string): Google place ID (e.g. "ChIJ32WYJnsbdkgR1FckbQTtMk8"), as
            returned in `place_id` by search_places / nearby_places
          feature_id (string): Google Maps feature ID (e.g.
            "0x47c6098d7d832a0f:0x9d8f878939adfa9f"), as returned in `feature_id`; when
            given it is used instead of place_id and the call is faster
          hl (string): language code for the results, e.g. "en", "de"
          gl (string): country code for the results, e.g. "us", "gb"
          max_age (integer): Serve a stored answer only when it was read at most this many
            seconds ago (0 to 86400); older, the site is read again. Without it a stored
            answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
            refresh=true. Any other value is 400 invalid_max_age
        """
        return self._get("/place_details_with_status", {"place_id": place_id, "feature_id": feature_id, "hl": hl, "gl": gl, "max_age": max_age})

    def search_places(self, *, query: Optional[str] = None, lat: Optional[float] = None, lng: Optional[float] = None, radius_m: Optional[float] = None, offset: Optional[int] = None, hl: Optional[str] = None, gl: Optional[str] = None, fields: Optional[str] = None, cursor: Optional[str] = None, max_age: Optional[int] = None) -> Dict[str, Any]:
        """
        Google Maps places matching a text query (a name, a business type or both) around a
        location, up to ~20 per page.

        Page with offset (20 per page). Fields Google does not give are null.

        Each successful request uses 5 credits.

        An answer is kept up to 6 hours and given again to the same request; `age` (or the
        `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
        `max_age=0` to read the site now.

        Parameters:
          query (string): what to search for; may contain a place name, a category, or an
            address/city
          lat (number): latitude of the map centre used to bias results (default central
            London)
          lng (number): longitude of the map centre used to bias results
          radius_m (number): approximate search area radius in metres around lat/lng
          offset (integer): number of results to skip, for paging (20 per page: 0, 20, 40,
            ...)
          hl (string): language code for the results, e.g. "en", "de"
          gl (string): country code for the results, e.g. "us", "gb"
          fields (string): Row fields to keep in a list answer, comma separated (at most
            50). A dot reaches into an object, or into each object of an array (venue.city).
            A name no row has is a 400 that lists the fields a row has
          cursor (string): pagination.next_cursor of the previous page, sent with the same
            other params: the next page of the same stored copy of the list, so a walk never
            skips or repeats a row when the cache refreshes or the site reorders. A cursor
            for other params is 400 invalid_cursor; a copy that is gone is 410
            cursor_expired (start again without cursor)
          max_age (integer): Serve a stored answer only when it was read at most this many
            seconds ago (0 to 86400); older, the site is read again. Without it a stored
            answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
            refresh=true. Any other value is 400 invalid_max_age
        """
        return self._get("/search_places", {"query": query, "lat": lat, "lng": lng, "radius_m": radius_m, "offset": offset, "hl": hl, "gl": gl, "fields": fields, "cursor": cursor, "max_age": max_age})

    def search_places_with_details(self, *, query: Optional[str] = None, lat: Optional[float] = None, lng: Optional[float] = None, radius_m: Optional[float] = None, offset: Optional[int] = None, details_limit: Optional[int] = None, hl: Optional[str] = None, gl: Optional[str] = None, max_age: Optional[int] = None) -> Dict[str, Any]:
        """
        Google Maps places matching a text query around a location, with full details of the
        top matches, in one call.

        Returns the same query, count and places as search_places, plus details for each of
        the first details_limit places (same order), exactly what place_details_v2 returns
        for it.

        Each successful request uses 5 credits.

        An answer is kept up to 6 hours and given again to the same request; `age` (or the
        `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
        `max_age=0` to read the site now.

        Parameters:
          query (string): what to search for; may contain a place name, a category, or an
            address/city
          lat (number): latitude of the map centre used to bias results (default central
            London)
          lng (number): longitude of the map centre used to bias results
          radius_m (number): approximate search area radius in metres around lat/lng
          offset (integer): number of results to skip, for paging (20 per page: 0, 20, 40,
            ...)
          details_limit (integer): how many of the returned places (from the first) to
            give full details for, 0 to 5
          hl (string): language code for the results, e.g. "en", "de"
          gl (string): country code for the results, e.g. "us", "gb"
          max_age (integer): Serve a stored answer only when it was read at most this many
            seconds ago (0 to 86400); older, the site is read again. Without it a stored
            answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
            refresh=true. Any other value is 400 invalid_max_age
        """
        return self._get("/search_places_with_details", {"query": query, "lat": lat, "lng": lng, "radius_m": radius_m, "offset": offset, "details_limit": details_limit, "hl": hl, "gl": gl, "max_age": max_age})

    def _get(self, path: str, params: Dict[str, Any]) -> Dict[str, Any]:
        query = {}
        for name, value in params.items():
            if value is None:
                continue
            text = str(value).lower() if isinstance(value, bool) else str(value)
            token = "{" + name + "}"
            if token in path:
                path = path.replace(token, urllib.parse.quote(text, safe=""))
            else:
                query[name] = text
        url = self.base_url + path + ("?" + urllib.parse.urlencode(query) if query else "")
        request = urllib.request.Request(
            url,
            headers={
                "Authorization": "Bearer " + self.api_key,
                "Accept": "application/json",
                "User-Agent": "google-maps-unofficial-sdk/0.1.0 (python)",
            },
        )
        try:
            with urllib.request.urlopen(request, timeout=self.timeout) as response:
                return json.loads(response.read())
        except urllib.error.HTTPError as error:
            body = error.read().decode("utf-8", "replace")
            try:
                detail = json.loads(body)
            except ValueError:
                detail = None
            if not isinstance(detail, dict):
                detail = {}
            raise ApiError(
                error.code,
                str(detail.get("error", "http_error")),
                str(detail.get("message", body[:200])),
            ) from None
