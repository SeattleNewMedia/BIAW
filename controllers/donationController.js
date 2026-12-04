
const { stripe } = require('../config/stripe');

const DONATION_PRICE_ID = 'price_1Q7hgGIONk3QNZzYdIIYclBN';
const NEW_DONATION_PRICE_ID = 'price_1PkrDyIONk3QNZzYc9wwiHvH';

class DonationController {

  // EXISTING DONATION CHECKOUT
  static async createCheckoutSession(req, res) {
    try {
      const successUrl = 'https://biaw.com/thank-you';
      const cancelUrl = 'https://biaw.com/payment-declined';

      const session = await stripe.checkout.sessions.create({
        mode: 'payment',
        submit_type: 'donate',
        line_items: [
          {
            price: DONATION_PRICE_ID,
            quantity: 1,
          },
        ],
        success_url: successUrl,
        cancel_url: cancelUrl,
        payment_intent_data: {
          description: 'BIAW donation',
          metadata: {
            payment_type: 'donation',
          },
        },
        metadata: {
          payment_type: 'donation',
        },
      });

      return res.status(200).json({
        success: true,
        checkoutUrl: session.url,
        sessionId: session.id,
      });

    } catch (error) {
      console.error('Error creating donation Checkout Session:', error);

      return res.status(500).json({
        success: false,
        message: 'Unable to start the donation checkout. Please try again.',
      });
    }
  }


  // NEW DONATION CHECKOUT
  static async createNewDonationCheckoutSession(req, res) {
  try {
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      submit_type: 'donate',

      // Donation product
      line_items: [
        {
          price: NEW_DONATION_PRICE_ID,
          quantity: 1,
        },
      ],

      // Individual name - Required
      name_collection: {
        individual: {
          enabled: true,
          optional: false,
        },
      },

      // Company - Optional text input
      // No built-in business-name checkbox
      custom_fields: [
        {
          key: 'company',
          label: {
            type: 'custom',
            custom: 'Company',
          },
          type: 'text',
          optional: true,
          text: {
            maximum_length: 255,
          },
        },
      ],

      // Phone number collection
      phone_number_collection: {
        enabled: true,
      },

      // Require billing address
      billing_address_collection: 'required',

      // Create Stripe Customer
      customer_creation: 'always',

      // Redirect URLs
      success_url: 'https://biaw.com/thank-you',
      cancel_url: 'https://biaw.com/payment-declined',

      // Payment Intent details
      payment_intent_data: {
        description: 'BIAW new donation',
        metadata: {
          payment_type: 'new_donation',
        },
      },

      // Checkout Session metadata
      metadata: {
        payment_type: 'new_donation',
      },
    });

    return res.status(200).json({
      success: true,
      checkoutUrl: session.url,
      sessionId: session.id,
    });

  } catch (error) {
    console.error(
      'Error creating new donation Checkout Session:',
      error
    );

    return res.status(500).json({
      success: false,
      message: 'Unable to start the new donation checkout. Please try again.',
    });
  }
}


}

module.exports = DonationController;
