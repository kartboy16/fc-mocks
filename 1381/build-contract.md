# Build contract: #1381 Edit HTML Post, add a new Post Category (final, B only)

Issue: [#1381](https://github.com/kartboy16/content-library/issues/1381). Related: [#1247](https://github.com/kartboy16/content-library/issues/1247), [#1259](https://github.com/kartboy16/content-library/issues/1259).

Review comment: [review comment on #1381](https://github.com/kartboy16/content-library/issues/1381#issuecomment-8299766714)

Mock hub: https://kartboy16.github.io/fc-mocks/1381/

Chosen mock, B: https://kartboy16.github.io/fc-mocks/1381/b-dialog.html

Status: **Chosen (Alex, Jan 1)**. Alex picked Direction B, the + New category dialog, on Jan 1, 2027 at 10:46 PM PT. This is the final contract for B only. The build waits until Alex says to build. Not agent-ready.

## Current behaviour
- `imports/ui/admin/CreateHtmlPostPage.jsx` renders **Classification → Post Categories** as a multi-select `Select` of every `MasterCategories` document. Saving the post stores `_id`, `name`, `slug` and `termId` in `postCategories`.
- `masterCategories.add` in `server/master-category-methods.js` is admin-only and requires `kind` to be Product or Service. The separate Admin Categories screen uses it. Its duplicate check is by slug and returns an error.
- `MasterCategories` is also the product/service catalog, so a post category added from Edit HTML Post must not silently change that catalog's behavior. Add a small admin-only `masterCategories.addPostCategory` method that writes to the same collection. Under the proposed defaults, assign `kind` using the existing Product/Service heuristic. Verify how these categories appear in the other category screens. If there is a conflict, check with Alex before changing the default.
- Sending a post uses `resolveCategoryIds` in `server/website-publisher/wordpress-taxonomy.js`: it reads all pages of the advisor site's WordPress categories, matches by slug, creates a missing category, and handles `term_exists` (#1247). The published-post editor from #1247/#1259 uses `server/website-publisher/wordpress-post-categories.js`, which does the same for live posts.

## Chosen direction B
- Keep the existing Post Categories multi-select and add **+ New category** beside the field label, also available at the bottom of the list.
- The **New post category** dialog has one **Category name** field and shows the generated slug below it.
- For a new name, the dialog offers **Cancel** and **Add category**. Cancel closes the dialog without saving.
- If the name matches an existing category, the dialog shows that category and its slug, and the button becomes **Select existing category**.
- Direction A (add inline) was not chosen. Its mock remains for reference only.

## Behaviour
- Trim the name and collapse repeated spaces.
- Compare names ignoring case and extra spaces. A match selects the existing category and shows: “Family” already exists. Selected the existing category.
- Generate the slug with the existing rule: lowercase, replace runs of non-alphanumeric characters with a hyphen, and trim hyphens. The slug is read-only and also appears in the FC category list.
- If two different names produce the same slug (for example “Family!” and “Family”), select the existing category with that slug too.
- Empty or whitespace-only: “Enter a category name.”
- More than 100 characters: “Category names can be up to 100 characters.” The 100-character limit matches the published-post category editor.
- Reject names that produce no slug, such as “!!!”.
- Add saves the category immediately to the shared FC category list (`MasterCategories`) and selects it for the post. It remains available if the admin leaves without saving the post. Saving the post attaches selected categories to that post.
- Repeat validation and duplicate checks on the server. Prevent duplicate records from simultaneous adds.
- Under the field: “New categories are saved to the FC category list right away. When the post is sent, the category is created on each advisor’s WordPress site if it is missing there.”
- Adding a category does not contact WordPress or change already published posts. Sending uses the existing create-if-missing path and respects `doNotSendCategoriesAndTags`.

## States
- Closed selection, open list, dialog open, existing match, validation error, saving, saved, cancelled, and save error (keep the entered name and show a retry message).
- Mobile: the dialog becomes full width within the screen.

## In scope / out of scope
- In scope: admin Edit HTML Post, and the same shared component when creating an HTML post.
- Out of scope: Direction A (add inline), renaming or deleting categories, editing slugs, bulk updates to published posts, and changes to Advisor Sources.

## Email option
No email option: this is an internal admin field.

## Defaults
The seven defaults are **proposed, not separately confirmed; Alex can still change them**.

1. Save a new category to the shared FC category list immediately, and select it for the current post.
2. Trim and collapse spaces, but keep the capitalization the admin typed.
3. Generate a read-only slug automatically.
4. Limit names to 100 characters.
5. Reuse an existing category when the normalized name or slug matches.
6. Don't ask for Product or Service when adding a category from Edit HTML Post; assign the type using the existing Product/Service heuristic.
7. Create the WordPress category only when the post is sent, using the existing path.

## Estimate (real agent time)
| Direction | Cloud build | FC Tester + fixes | Total |
|---|---|---|---|
| **B (chosen)** | 0.75–1.25 h | 0.5–0.75 h | **1.25–2 h** |
