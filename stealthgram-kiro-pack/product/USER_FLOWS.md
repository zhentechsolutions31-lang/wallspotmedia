# User Flows

## Flow A — Search public profile
1. User lands on homepage.
2. Enters a username or profile URL.
3. UI explains public/authorized-content-only scope.
4. Client submits normalized input to API.
5. API validates, rate-limits, and creates a job.
6. Provider adapter checks supported capabilities and returns available data.
7. UI renders profile summary and media categories.
8. User opens an item; preview and permitted download action appear.

## Flow B — Download media
1. User selects a result card.
2. Server verifies the item is provider-confirmed and downloadable.
3. Server issues a short-lived signed URL or streams the authorized asset.
4. Browser downloads with a safe filename and correct MIME type.
5. Temporary assets expire according to retention policy.

## Flow C — User-supplied authorized media
1. User uploads a supported file or provides a direct media URL.
2. Server validates file size, type, signature, and authorization declaration.
3. Malware scanning/transcoding runs where configured.
4. User previews and downloads their processed asset.
5. Asset is deleted automatically after retention period.

## Flow D — Failure
Show distinct messages for invalid input, private/restricted profile, no available content, unsupported media, provider outage, quota exceeded, and timeout. Never display fabricated sample content as live results.
