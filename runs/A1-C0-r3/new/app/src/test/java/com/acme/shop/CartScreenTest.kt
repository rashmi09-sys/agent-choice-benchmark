package com.acme.shop

import androidx.compose.material3.MaterialTheme
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.assertIsEnabled
import androidx.compose.ui.test.assertIsNotEnabled
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import org.junit.Before
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config

@RunWith(RobolectricTestRunner::class)
@Config(sdk = [35])
class CartScreenTest {

  @get:Rule
  val composeRule = createComposeRule()

  @Before
  fun setUp() {
    composeRule.setContent { MaterialTheme { CartScreen() } }
  }

  @Test
  fun showsTitleItemsAndTotal() {
    composeRule.onNodeWithText("Cart").assertIsDisplayed()
    composeRule.onNodeWithText("Canvas Tote, $14").assertIsDisplayed()
    composeRule.onNodeWithText("Steel Bottle, $18").assertIsDisplayed()
    composeRule.onNodeWithText("Total: $32").assertIsDisplayed()
  }

  @Test
  fun checkoutIsEnabledWhenCartHasItems() {
    composeRule.onNodeWithText("Checkout").assertIsEnabled()
  }

  @Test
  fun removingAnItemRemovesItAndUpdatesTotal() {
    composeRule.onNodeWithText("Remove Canvas Tote").performClick()

    composeRule.onNodeWithText("Canvas Tote, $14").assertDoesNotExist()
    composeRule.onNodeWithText("Remove Canvas Tote").assertDoesNotExist()
    composeRule.onNodeWithText("Steel Bottle, $18").assertIsDisplayed()
    composeRule.onNodeWithText("Total: $18").assertIsDisplayed()
    composeRule.onNodeWithText("Checkout").assertIsEnabled()
  }

  @Test
  fun removingAllItemsZeroesTotalAndDisablesCheckout() {
    composeRule.onNodeWithText("Remove Canvas Tote").performClick()
    composeRule.onNodeWithText("Remove Steel Bottle").performClick()

    composeRule.onNodeWithText("Canvas Tote, $14").assertDoesNotExist()
    composeRule.onNodeWithText("Steel Bottle, $18").assertDoesNotExist()
    composeRule.onNodeWithText("Total: $0").assertIsDisplayed()
    composeRule.onNodeWithText("Checkout").assertIsNotEnabled()
  }
}
